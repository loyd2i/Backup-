export type ThemeId = 'default' | 'console-noir' | 'neon-studio' | 'minimal';

export const THEME_STORAGE_KEY = 'studiolib-theme';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  swatches: [string, string, string]; // fond, carte, accent - pour l'aperçu
}

export const THEMES: ThemeOption[] = [
  {
    id: 'default',
    name: 'Bleu nuit (actuel)',
    description: 'Le thème par défaut de Studiolib.',
    swatches: ['#06080f', '#0d1424', '#2952d9'],
  },
  {
    id: 'console-noir',
    name: 'Console Noir',
    description: 'Noir chaud, accent cuivre/ambre, grain subtil.',
    swatches: ['#0a0a0b', '#15120d', '#c2762f'],
  },
  {
    id: 'neon-studio',
    name: 'Néon Studio',
    description: 'Dégradé bleu/violet, ambiance glassmorphism.',
    swatches: ['#0a0e1a', '#0d1424', '#2563eb'],
  },
  {
    id: 'minimal',
    name: 'Studio Minimal',
    description: 'Noir sobre, accent indigo précis, grille discrète.',
    swatches: ['#0a0a0a', '#141414', '#4f46e5'],
  },
];

export function isThemeId(value: string | null): value is ThemeId {
  return !!value && THEMES.some((t) => t.id === value);
}

export function getStoredTheme(): ThemeId {
  if (typeof window === 'undefined') return 'default';
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return isThemeId(stored) ? stored : 'default';
}

export function applyTheme(id: ThemeId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.setAttribute('data-theme', id);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, id);
  } catch {
    // Stockage indisponible (navigation privée...) : le thème reste appliqué
    // pour la session en cours, simplement pas mémorisé pour la prochaine.
  }
}

// Script injecté en inline (voir layout.tsx) pour poser data-theme sur
// <html> avant le premier rendu React et éviter un flash du thème par
// défaut avant bascule vers le thème mémorisé.
export const THEME_INIT_SCRIPT = `
(function() {
  try {
    var t = localStorage.getItem('${THEME_STORAGE_KEY}');
    if (t && t !== 'default') document.documentElement.setAttribute('data-theme', t);
  } catch (e) {}
})();
`;
