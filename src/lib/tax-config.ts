// Configuration fiscale par pays pour la génération des factures/reçus.
//
// Le taux appliqué est celui du pays du STUDIO, pas de l'artiste qui
// réserve : une session en studio est un service exécuté physiquement
// dans un lieu donné, dont la TVA se détermine au lieu d'exécution
// (règle UE du "lieu de la prestation" pour les services culturels/
// artistiques, art. 53-54 de la directive 2006/112/CE) — donc le pays
// du studio est la bonne base, contrairement à une prestation numérique
// à distance.
//
// Note : cette règle ne couvre pas la marketplace (vente de sample
// packs/instrus, bien numérique). Une vente numérique à un particulier
// d'un autre pays de l'UE relève en principe du guichet unique européen
// (OSS) et du taux du pays de L'ACHETEUR au-delà d'un certain seuil
// annuel de ventes transfrontalières — non implémenté ici, à traiter
// séparément le jour où ces ventes internationales deviennent réelles.
//
// Taux standards (hors taux réduits) sourcés via Tax Foundation /
// Commission européenne, à vérifier avant toute activité réelle dans un
// nouveau pays : ces taux changent (ex. Estonie 22%→24% en 2025-07,
// Roumanie 19%→21% en 2025-08) et rien ici ne remplace une vérification
// fiscale/juridique locale avant une vraie activité commerciale dans ce
// pays (mentions de facture obligatoires, seuils d'immatriculation,
// équivalent local du droit de rétractation, etc.).

export interface TaxConfig {
  country: string;     // Code pays (ISO 3166-1 alpha-2)
  countryName: string; // Nom affiché
  vatRate: number;     // Taux de TVA standard (0.20 = 20%)
}

export const SUPPORTED_COUNTRIES: TaxConfig[] = [
  { country: 'FR', countryName: 'France', vatRate: 0.20 },
  { country: 'AT', countryName: 'Autriche', vatRate: 0.20 },
  { country: 'BE', countryName: 'Belgique', vatRate: 0.21 },
  { country: 'BG', countryName: 'Bulgarie', vatRate: 0.20 },
  { country: 'HR', countryName: 'Croatie', vatRate: 0.25 },
  { country: 'CY', countryName: 'Chypre', vatRate: 0.19 },
  { country: 'CZ', countryName: 'Tchéquie', vatRate: 0.21 },
  { country: 'DK', countryName: 'Danemark', vatRate: 0.25 },
  { country: 'EE', countryName: 'Estonie', vatRate: 0.24 },
  { country: 'FI', countryName: 'Finlande', vatRate: 0.255 },
  { country: 'DE', countryName: 'Allemagne', vatRate: 0.19 },
  { country: 'GR', countryName: 'Grèce', vatRate: 0.24 },
  { country: 'HU', countryName: 'Hongrie', vatRate: 0.27 },
  { country: 'IE', countryName: 'Irlande', vatRate: 0.23 },
  { country: 'IT', countryName: 'Italie', vatRate: 0.22 },
  { country: 'LV', countryName: 'Lettonie', vatRate: 0.21 },
  { country: 'LT', countryName: 'Lituanie', vatRate: 0.21 },
  { country: 'LU', countryName: 'Luxembourg', vatRate: 0.17 },
  { country: 'MT', countryName: 'Malte', vatRate: 0.18 },
  { country: 'NL', countryName: 'Pays-Bas', vatRate: 0.21 },
  { country: 'PL', countryName: 'Pologne', vatRate: 0.23 },
  { country: 'PT', countryName: 'Portugal', vatRate: 0.23 },
  { country: 'RO', countryName: 'Roumanie', vatRate: 0.21 },
  { country: 'SK', countryName: 'Slovaquie', vatRate: 0.23 },
  { country: 'SI', countryName: 'Slovénie', vatRate: 0.22 },
  { country: 'ES', countryName: 'Espagne', vatRate: 0.21 },
  { country: 'SE', countryName: 'Suède', vatRate: 0.25 },
  // Hors UE : régimes de TVA distincts, à valider localement avant toute
  // activité réelle (immatriculation, obligations déclaratives propres).
  { country: 'NO', countryName: 'Norvège', vatRate: 0.25 },
  { country: 'CH', countryName: 'Suisse', vatRate: 0.081 },
  { country: 'GB', countryName: 'Royaume-Uni', vatRate: 0.20 },
  // Canada : taux fédéral (TPS) uniquement — les taxes provinciales
  // (TVH/TVQ/PST, variables selon la province) ne sont pas incluses.
  { country: 'CA', countryName: 'Canada', vatRate: 0.05 },
];

const DEFAULT_TAX_CONFIG = SUPPORTED_COUNTRIES[0]; // France par défaut

export function getTaxConfig(country?: string | null): TaxConfig {
  return SUPPORTED_COUNTRIES.find((c) => c.country === country) || DEFAULT_TAX_CONFIG;
}

// Commission prélevée par la plateforme sur chaque session terminée (côté studio)
export const PLATFORM_COMMISSION_RATE = 0.03;

// Frais de service prélevés côté artiste à la réservation, en plus du prix studio
export const ARTIST_COMMISSION_RATE = 0.04;

// Délai avant le début de la session en dessous duquel une annulation par
// l'artiste n'est plus possible depuis l'application (le studio ne peut plus
// revendre le créneau à temps). Au-delà de ce délai, l'annulation reste
// possible et rembourse intégralement les frais de service.
export const ARTIST_CANCELLATION_CUTOFF_HOURS = 12;

// Commission plateforme sur une vente marketplace (sample packs / instrus),
// alignée sur le taux des réservations (voir BUSINESS-PLAN.md).
export const MARKETPLACE_COMMISSION_RATE = ARTIST_COMMISSION_RATE;
