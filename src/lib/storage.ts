import { writeFile, mkdir, readFile, unlink } from 'fs/promises';
import path from 'path';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';

// Stockage des fichiers uploadés (photos, pochettes, pistes audio, pièces
// jointes...). Deux modes, choisis au démarrage selon les variables
// d'environnement S3_* :
//
// - Sans S3_* : stockage sur le disque local du serveur (comportement
//   historique). Fonctionne sans rien configurer, mais ne survit pas à un
//   déploiement serverless (système de fichiers éphémère) et ne peut pas
//   être partagé entre plusieurs instances du serveur.
// - Avec S3_* : stockage sur un espace compatible S3 (Cloudflare R2, AWS S3,
//   Backblaze B2...). Nécessaire avant un vrai déploiement en production.
//
// `key` identifie un fichier indépendamment du mode de stockage, ex.
// "studios/abc123.jpg" ou "files/xyz.pdf". En mode local, tout fichier est
// servi dynamiquement par /api/files/[...path] (cf. cette route) plutôt que
// statiquement par Next : le serveur autonome ("output: standalone") ne sait
// servir depuis public/ que ce qui existait au moment du build, donc un
// fichier ajouté après coup y serait introuvable en passant par une URL
// statique. La route dynamique relit le disque à chaque requête.
//
// L'emplacement sur disque (localPathForKey) garde trois cas, pour que les
// URLs déjà en base de données (générées avant ce correctif, au format
// statique "/uploads/..." ou "/audio/...") continuent de fonctionner tant
// que le fichier correspondant existe encore dans public/ (recopié tel quel
// à chaque build) :
// - "files/<nom>"  -> stocké hors de public/, dans <cwd>/uploads.
// - "audio/<nom>"  -> stocké dans public/audio (pistes des versions de morceaux).
// - tout le reste  -> stocké dans public/uploads/<key>.

const S3_ENDPOINT = process.env.S3_ENDPOINT;
const S3_BUCKET = process.env.S3_BUCKET;
const S3_REGION = process.env.S3_REGION || 'auto';
const S3_ACCESS_KEY_ID = process.env.S3_ACCESS_KEY_ID;
const S3_SECRET_ACCESS_KEY = process.env.S3_SECRET_ACCESS_KEY;
const S3_PUBLIC_BASE_URL = process.env.S3_PUBLIC_BASE_URL;

export const isS3Configured = Boolean(
  S3_ENDPOINT && S3_BUCKET && S3_ACCESS_KEY_ID && S3_SECRET_ACCESS_KEY
);

let s3Client: S3Client | null = null;
function getS3Client(): S3Client {
  if (!s3Client) {
    s3Client = new S3Client({
      endpoint: S3_ENDPOINT,
      region: S3_REGION,
      credentials: {
        accessKeyId: S3_ACCESS_KEY_ID!,
        secretAccessKey: S3_SECRET_ACCESS_KEY!,
      },
      // Les hébergeurs S3-compatibles (R2, MinIO...) exigent le style
      // "path" (endpoint/bucket/clé) plutôt que le style "virtual-hosted"
      // (bucket.endpoint/clé) qu'AWS S3 utilise par défaut.
      forcePathStyle: true,
    });
  }
  return s3Client;
}

function localPathForKey(key: string): string {
  if (key.startsWith('files/')) {
    return path.join(process.cwd(), 'uploads', key.slice('files/'.length));
  }
  if (key.startsWith('audio/')) {
    return path.join(process.cwd(), 'public', 'audio', key.slice('audio/'.length));
  }
  return path.join(process.cwd(), 'public', 'uploads', key);
}

function localUrlForKey(key: string): string {
  // Toujours servi par la route dynamique /api/files/[...path] (voir
  // commentaire plus haut) - jamais par une URL statique "/uploads/..." ou
  // "/audio/...", qui ne survivrait pas à un fichier ajouté après le build.
  return `/api/files/${key}`;
}

/** Enregistre un fichier et renvoie l'URL à stocker en base de données. */
export async function putObject(
  key: string,
  data: Buffer,
  contentType?: string
): Promise<string> {
  if (isS3Configured) {
    await getS3Client().send(
      new PutObjectCommand({
        Bucket: S3_BUCKET,
        Key: key,
        Body: data,
        ContentType: contentType,
      })
    );
    const base = S3_PUBLIC_BASE_URL || `${S3_ENDPOINT}/${S3_BUCKET}`;
    return `${base.replace(/\/$/, '')}/${key}`;
  }

  const filePath = localPathForKey(key);
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, data);
  return localUrlForKey(key);
}

/** Relit un fichier précédemment stocké avec putObject (même `key`). */
export async function getObject(key: string): Promise<Buffer | null> {
  try {
    if (isS3Configured) {
      const res = await getS3Client().send(
        new GetObjectCommand({ Bucket: S3_BUCKET, Key: key })
      );
      const bytes = await res.Body?.transformToByteArray();
      return bytes ? Buffer.from(bytes) : null;
    }
    return await readFile(localPathForKey(key));
  } catch {
    return null;
  }
}

/** Supprime un fichier précédemment stocké avec putObject. */
export async function deleteObject(key: string): Promise<void> {
  try {
    if (isS3Configured) {
      await getS3Client().send(
        new DeleteObjectCommand({ Bucket: S3_BUCKET, Key: key })
      );
      return;
    }
    await unlink(localPathForKey(key));
  } catch {
    // Fichier déjà absent : rien à faire.
  }
}
