export type NavStyle = 'bars' | 'grid';

const NAV_STYLE_STORAGE_KEY = 'studiolib-nav-style';
export const NAV_STYLE_CHANGE_EVENT = 'studiolib-nav-style-change';

export function getStoredNavStyle(): NavStyle {
  if (typeof window === 'undefined') return 'bars';
  const stored = window.localStorage.getItem(NAV_STYLE_STORAGE_KEY);
  return stored === 'grid' ? 'grid' : 'bars';
}

export function setStoredNavStyle(style: NavStyle): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NAV_STYLE_STORAGE_KEY, style);
  } catch {
    // Stockage indisponible : la préférence reste appliquée pour la
    // session en cours, simplement pas mémorisée pour la prochaine.
  }
  // AppLayout reste monté en continu pendant toute la navigation dans
  // l'app (seul le contenu change) : sans cet événement, le choix fait
  // en Réglages n'apparaîtrait qu'au prochain rechargement complet.
  window.dispatchEvent(new CustomEvent(NAV_STYLE_CHANGE_EVENT, { detail: style }));
}
