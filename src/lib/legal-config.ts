// Informations légales de l'éditeur, centralisées ici pour n'avoir qu'un
// seul endroit à mettre à jour. Source : extrait Insee/RNE du 25/12/2026.
//
// Reste à compléter avant toute mise en ligne réelle (et avant toute demande
// de compte Stripe, qui vérifie ces pages) : l'hébergeur de production, pas
// encore choisi, et un médiateur de la consommation.
export const LEGAL_ENTITY = {
  // Nom et prénom de l'entrepreneur individuel (identité légale, pas
  // forcément la marque "Studiolib")
  fullName: 'Loïc Hamonnais',
  // Nom commercial / marque
  brandName: 'Studiolib',
  siren: '888 724 937',
  siret: '888 724 937 00022',
  activity: 'Enregistrement sonore et édition musicale (code APE/NAF 5920Z)',
  address: '9 G rue du Truchet, 38450 Vif',
  email: 'l.hamonnais@gmail.com',
  phone: '',
  vatNumber: 'FR37888724937',
  // Hébergeur du site (pas la machine physique si auto-hébergée : l'entité
  // légale responsable de l'infrastructure visible depuis internet, ex. le
  // reverse proxy Cloudflare une fois en place, ou un hébergeur cloud si
  // l'auto-hébergement est abandonné)
  hostName: '[Nom de l\'hébergeur]',
  hostAddress: '[Adresse de l\'hébergeur]',
} as const;

export const LEGAL_LAST_UPDATED = '26 décembre 2026';
