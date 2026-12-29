import { NextRequest, NextResponse } from 'next/server';
import { getObject } from '@/lib/storage';

// Sert dynamiquement tout fichier stocké localement (voir src/lib/storage.ts),
// quel que soit son préfixe de clé ("files/", "audio/", "tracks/", "studios/"...).
// Nécessaire car le serveur autonome ("output: standalone", voir next.config)
// ne sait servir statiquement que les fichiers présents dans public/ au
// moment du build - un fichier uploadé après coup via putObject() y serait
// introuvable si on comptait sur le serveur de fichiers statiques de Next.
// Une route dynamique comme celle-ci relit le disque à chaque requête, donc
// elle voit toujours les fichiers créés après le démarrage du serveur.
//
// Deux formats d'URL acceptés :
// - /api/files/<prefixe>/<nom>  (format actuel, un segment par partie de la
//   clé de stockage, ex. /api/files/files/xyz.pdf, /api/files/audio/xyz.mp3)
// - /api/files/<nom>            (ancien format, un seul segment : généré par
//   l'ancienne route avant ce correctif, pour les clés "files/<nom>"
//   uniquement - celles-ci étaient déjà servies hors de public/ et ne
//   doivent pas casser pour les URLs déjà en base de données)
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path: segments } = await params;

    // Sans ce contrôle par segment, un visiteur pourrait glisser ".." ou un
    // slash encodé dans un segment pour sortir du dossier de stockage et lire
    // n'importe quel fichier lisible par le serveur (ex. .env).
    if (
      !segments ||
      segments.length === 0 ||
      segments.some((seg) => !seg || seg.includes('..') || seg.includes('/') || seg.includes('\\'))
    ) {
      return NextResponse.json({ error: 'Fichier non trouvé' }, { status: 404 });
    }

    // Ancien format (un seul segment) : ces URLs ne désignaient que des
    // fichiers "files/<nom>" (voir commentaire plus haut).
    const key = segments.length === 1 ? `files/${segments[0]}` : segments.join('/');

    const fileBuffer = await getObject(key);
    if (!fileBuffer) {
      return NextResponse.json({ error: 'Fichier non trouvé' }, { status: 404 });
    }

    const filename = segments[segments.length - 1];
    const ext = filename.split('.').pop()?.toLowerCase();
    let contentType = 'application/octet-stream';

    switch (ext) {
      case 'jpg':
      case 'jpeg':
        contentType = 'image/jpeg';
        break;
      case 'png':
        contentType = 'image/png';
        break;
      case 'gif':
        contentType = 'image/gif';
        break;
      case 'mp3':
        contentType = 'audio/mpeg';
        break;
      case 'wav':
        contentType = 'audio/wav';
        break;
      case 'mp4':
        contentType = 'video/mp4';
        break;
      case 'pdf':
        contentType = 'application/pdf';
        break;
    }

    return new NextResponse(new Uint8Array(fileBuffer), {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `inline; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error('Erreur lecture fichier:', error);
    return NextResponse.json({ error: 'Fichier non trouvé' }, { status: 404 });
  }
}
