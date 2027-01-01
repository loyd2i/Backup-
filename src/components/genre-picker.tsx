'use client';

import { useState } from 'react';
import { MUSIC_GENRES } from '@/lib/music-genres';

interface GenrePickerProps {
  value: string;
  onChange: (value: string) => void;
}

// Sélecteur de styles musicaux en chips, groupés par genre/sous-genre
// (src/lib/music-genres.ts). Les familles tiennent sur une seule ligne
// défilante horizontalement ; cliquer sur l'une d'elles déplie ses styles
// juste en dessous, pour ne pas imposer ~100 chips ni 11 lignes empilées
// d'un coup dans un formulaire. La valeur reste une chaîne de tags
// séparés par virgule, comme le champ qu'elle remplace (Track.genre,
// User.genre, MarketplaceItem.genre).
export default function GenrePicker({ value, onChange }: GenrePickerProps) {
  const selected = value.split(',').map((g) => g.trim()).filter(Boolean);
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  const toggle = (genre: string) => {
    const next = selected.includes(genre) ? selected.filter((g) => g !== genre) : [...selected, genre];
    onChange(next.join(', '));
  };

  const openCat = MUSIC_GENRES.find((c) => c.category === openCategory);

  return (
    <div>
      {selected.length > 0 && (
        <p className="text-[#6366f1] text-xs mb-2">
          {selected.length} sélectionné{selected.length !== 1 ? 's' : ''}
        </p>
      )}
      <div className="bg-[#2a2a2a] rounded-lg border border-[#3a3a3a]">
        <div className="flex items-center gap-1.5 overflow-x-auto px-2 py-2">
          {MUSIC_GENRES.map((cat) => {
            const isOpen = openCategory === cat.category;
            const selectedInCat = cat.genres.filter((g) => selected.includes(g));
            return (
              <button
                key={cat.category}
                type="button"
                onClick={() => setOpenCategory(isOpen ? null : cat.category)}
                className={`flex-shrink-0 text-xs px-2.5 py-1.5 rounded-full whitespace-nowrap transition-colors ${
                  isOpen ? 'bg-[#6366f1] text-white' : selectedInCat.length > 0 ? 'bg-[#1a1a1a] text-[#6366f1]' : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
                }`}
              >
                {cat.category}
                {selectedInCat.length > 0 && ` (${selectedInCat.length})`}
              </button>
            );
          })}
        </div>
        {openCat && (
          <div className="flex flex-wrap gap-1.5 px-3 pb-3 pt-1 border-t border-[#3a3a3a]">
            {openCat.genres.map((g) => {
              const active = selected.includes(g);
              return (
                <button
                  key={g}
                  type="button"
                  onClick={() => toggle(g)}
                  className={`text-xs px-2.5 py-1 rounded-full transition-colors ${
                    active ? 'bg-[#6366f1] text-white' : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
                  }`}
                >
                  {g}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
