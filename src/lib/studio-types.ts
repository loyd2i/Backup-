export interface StudioTypeInfo {
  value: string;
  label: string;
  shortLabel: string;
  color: string;
}

export const STUDIO_TYPES: StudioTypeInfo[] = [
  { value: 'professionnel', label: 'Studio professionnel', shortLabel: 'Pro', color: '#6366f1' },
  { value: 'home_studio', label: 'Home studio', shortLabel: 'Home', color: '#f59e0b' },
  { value: 'salle_repetition', label: 'Salle de répétition', shortLabel: 'Répétition', color: '#10b981' },
  { value: 'mobile', label: 'Studio mobile', shortLabel: 'Mobile', color: '#ec4899' },
  { value: 'ecole', label: 'École de musique', shortLabel: 'École', color: '#eab308' },
];

export function getStudioTypeInfo(type: string | null | undefined): StudioTypeInfo {
  return STUDIO_TYPES.find((t) => t.value === type) || STUDIO_TYPES[0];
}
