'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { MUSIC_GENRES } from '@/lib/music-genres';

interface GenrePickerProps {
  value: string;
  onChange: (value: string) => void;
}

// Sélecteur de styles musicaux en chips, groupés par genre/sous-genre
// (src/lib/music-genres.ts). Chaque genre est une cellule repliable
// (fermée par défaut, sauf si elle contient déjà une sélection) pour ne
// pas imposer ~100 chips d'un coup dans un formulaire. La valeur reste une
// chaîne de tags séparés par virgule, comme le champ qu'elle remplace
// (Track.genre, User.genre, MarketplaceItem.genre).
export default function GenrePicker({ value, onChange }: GenrePickerProps) {
  const selected = value.split(',').map((g) => g.trim()).filter(Boolean);
  const [openCategory, setOpenCategory] = useState<string | null>(null);

  const toggle = (genre: string) => {
    const next = selected.includes(genre) ? selected.filter((g) => g !== genre) : [...selected, genre];
    onChange(next.join(', '));
  };

  return (
    <div>
      {selected.length > 0 && (
        <p className="text-[#6366f1] text-xs mb-2">
          {selected.length} sélectionné{selected.length !== 1 ? 's' : ''}
        </p>
      )}
      <div className="bg-[#2a2a2a] rounded-lg border border-[#3a3a3a] divide-y divide-[#3a3a3a] overflow-hidden">
        {MUSIC_GENRES.map((cat) => {
          const isOpen = openCategory === cat.category;
          const selectedInCat = cat.genres.filter((g) => selected.includes(g));
          return (
            <div key={cat.category}>
              <button
                type="button"
                onClick={() => setOpenCategory(isOpen ? null : cat.category)}
                className="w-full flex items-center justify-between px-3 py-2.5 text-left hover:bg-black/20 transition-colors"
              >
                <span className="text-sm text-gray-300 font-medium">
                  {cat.category}
                  {selectedInCat.length > 0 && (
                    <span className="text-[#6366f1] ml-2">
                      {selectedInCat.length} sélectionné{selectedInCat.length !== 1 ? 's' : ''}
                    </span>
                  )}
                </span>
                <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} />
              </button>
              {isOpen && (
                <div className="flex flex-wrap gap-1.5 px-3 pb-3">
                  {cat.genres.map((g) => {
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
          );
        })}
      </div>
    </div>
  );
}
