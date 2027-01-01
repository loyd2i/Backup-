'use client';

import TagPicker from './tag-picker';
import { MUSIC_GENRES } from '@/lib/music-genres';

interface GenrePickerProps {
  value: string;
  onChange: (value: string) => void;
}

// Sélecteur de styles musicaux (src/lib/music-genres.ts), voir TagPicker
// pour le fonctionnement (popup, catégories repliables, descriptif).
export default function GenrePicker({ value, onChange }: GenrePickerProps) {
  return (
    <TagPicker
      value={value}
      onChange={onChange}
      categories={MUSIC_GENRES.map((c) => ({ category: c.category, items: c.genres }))}
      title="Styles musicaux"
      placeholder="Choisir des styles..."
    />
  );
}
