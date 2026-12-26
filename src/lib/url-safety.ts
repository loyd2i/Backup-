// N'autorise que http(s) pour les URLs fournies par les utilisateurs (réseaux
// sociaux, liens personnalisés, site web) et rendues telles quelles en href
// sur des pages publiques (fiches studio/artiste). Un schéma comme
// javascript: y exécuterait du code arbitraire chez tout visiteur cliquant
// le lien.
export function isSafeHttpUrl(value: string): boolean {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}

// Pochette générée par notre propre endpoint d'upload (ex. coverUrl d'une
// release/collection Onelib) : un chemin serveur relatif, jamais une URL
// externe. Sans ce contrôle à l'écriture, un "../../.env" accepté tel quel
// permettrait de lire n'importe quel fichier lisible par le serveur dès
// qu'un kit de distribution est généré (voir les routes kit/route.ts).
export function isSafeLocalUploadPath(value: string): boolean {
  return value.startsWith('/uploads/') && !value.includes('..') && !value.includes('\\');
}
