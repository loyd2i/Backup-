'use client';

import { MUSIC_GENRES } from '@/lib/music-genres';

interface GenrePickerProps {
  value: string;
  onChange: (value: string) => void;
  maxHeightClassName?: string;
}

// Sélecteur de styles musicaux en chips, groupés par genre/sous-genre
// (src/lib/music-genres.ts). La valeur reste une chaîne de tags séparés
// par virgule, comme le champ qu'elle remplace (Track.genre, User.genre,
// MarketplaceItem.genre) - ce composant ne fait que guider la saisie.
export default function GenrePicker({ value, onChange, maxHeightClassName = 'max-h-56' }: GenrePickerProps) {
  const selected = value.split(',').map((g) => g.trim()).filter(Boolean);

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
      <div className={`${maxHeightClassName} overflow-y-auto pr-1 space-y-3 bg-[#2a2a2a] rounded-lg p-3 border border-[#3a3a3a]`}>
        {MUSIC_GENRES.map((cat) => (
          <div key={cat.category}>
            <p className="text-gray-500 text-xs font-medium mb-1.5">{cat.category}</p>
            <div className="flex flex-wrap gap-1.5">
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
          </div>
        ))}
      </div>
    </div>
  );
}
