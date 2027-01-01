// Palette proposée aux studios pour personnaliser leur fiche (voir
// StudioEditModal). Une couleur personnalisée reste possible via un champ
// <input type="color"> à côté de ces pastilles.
export const STUDIO_ACCENT_PRESETS: string[] = [
  '#6366f1', // Indigo (identique au thème par défaut - "pas de couleur")
  '#2563eb', // Bleu
  '#0ea5e9', // Cyan
  '#10b981', // Émeraude
  '#eab308', // Or
  '#f97316', // Orange
  '#ef4444', // Rouge
  '#ec4899', // Rose
  '#a855f7', // Violet
];

export const DEFAULT_STUDIO_ACCENT = '#6366f1';
const DEFAULT_STUDIO_ACCENT_HOVER = '#5558e3';

function isValidHex(hex: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(hex);
}

// Assombrit une couleur hex d'environ 12% - utilisé pour l'état :hover,
// pour ne pas demander une 2e couleur à l'utilisateur.
export function darkenHex(hex: string, amount = 0.12): string {
  if (!isValidHex(hex)) return hex;
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.round(((num >> 16) & 0xff) * (1 - amount)));
  const g = Math.max(0, Math.round(((num >> 8) & 0xff) * (1 - amount)));
  const b = Math.max(0, Math.round((num & 0xff) * (1 - amount)));
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

// Version translucide d'une couleur hex - utilisée pour les boutons "effet
// verre" des menus de navigation (voir .btn-glass dans globals.css), qui
// doivent rester teintés de la couleur d'accent même sans classe Tailwind
// dédiée (ex: menu carré mobile, dont la couleur vient d'un style inline).
export function hexToRgba(hex: string, alpha: number): string {
  if (!isValidHex(hex)) return hex;
  const num = parseInt(hex.slice(1), 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getStudioAccentVars(accentColor?: string | null): { accent: string; accentHover: string } {
  const accent = accentColor && isValidHex(accentColor) ? accentColor : DEFAULT_STUDIO_ACCENT;
  const accentHover = accentColor && isValidHex(accentColor) ? darkenHex(accentColor) : DEFAULT_STUDIO_ACCENT_HOVER;
  return { accent, accentHover };
}
