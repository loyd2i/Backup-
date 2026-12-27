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
// "studios/abc123.jpg" ou "files/xyz.pdf". Deux préfixes ont un mapping
// particulier en mode local pour préserver les URLs historiques déjà en
// base de données :
// - "files/<nom>"  -> stocké hors de public/, servi par /api/files/[filename]
//                     (cf. cette route - fichiers génériques, pas de
//                     serving statique direct par Next).
// - "audio/<nom>"  -> stocké dans public/audio (pistes des versions de morceaux).
// - tout le reste  -> stocké dans public/uploads/<key>, servi statiquement.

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
  if (key.startsWith('files/')) return `/api/files/${key.slice('files/'.length)}`;
  if (key.startsWith('audio/')) return `/audio/${key.slice('audio/'.length)}`;
  return `/uploads/${key}`;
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
