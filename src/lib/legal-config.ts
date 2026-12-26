// Informations légales de l'éditeur, centralisées ici pour n'avoir qu'un
// seul endroit à mettre à jour une fois l'immatriculation effective (auto-
// entrepreneur) et l'hébergement de production choisis. Tant que ces
// informations ne sont pas réelles, les pages légales ne doivent pas être
// considérées comme publiables en l'état - seule la structure est prête.
//
// À compléter avant toute mise en ligne réelle (et avant toute demande de
// compte Stripe, qui vérifie ces pages) :
export const LEGAL_ENTITY = {
  // Nom et prénom de l'auto-entrepreneur (identité légale, pas forcément la
  // marque "Studiolib")
  fullName: '[Nom et prénom de l\'auto-entrepreneur]',
  // Nom commercial / marque
  brandName: 'Studiolib',
  siret: '[Numéro SIRET]',
  address: '[Adresse de l\'entreprise individuelle]',
  email: '[adresse e-mail de contact]',
  phone: '[Téléphone (optionnel)]',
  // Auto-entrepreneur : franchise en base de TVA par défaut (à ajuster si
  // le seuil de franchise est dépassé)
  vatStatus: 'TVA non applicable, art. 293 B du Code général des impôts',
  // Hébergeur du site (pas la machine physique si auto-hébergée : l'entité
  // légale responsable de l'infrastructure visible depuis internet, ex. le
  // reverse proxy Cloudflare une fois en place, ou un hébergeur cloud si
  // l'auto-hébergement est abandonné)
  hostName: '[Nom de l\'hébergeur]',
  hostAddress: '[Adresse de l\'hébergeur]',
} as const;

export const LEGAL_LAST_UPDATED = '[à mettre à jour à chaque publication]';
