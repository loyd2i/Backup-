'use client';

import { useState } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { MUSIC_GENRES, type GenreInfo } from '@/lib/music-genres';

interface GenrePickerProps {
  value: string;
  onChange: (value: string) => void;
}

// Sélecteur de styles musicaux en popup, groupés par genre/sous-genre
// (src/lib/music-genres.ts). Chaque famille est une cellule repliable
// (fermée par défaut) pour ne pas imposer ~100 chips d'un coup ; choisir un
// style affiche son descriptif + emoji. La valeur reste une chaîne de tags
// séparés par virgule, comme le champ qu'elle remplace (Track.genre,
// User.genre, MarketplaceItem.genre).
export default function GenrePicker({ value, onChange }: GenrePickerProps) {
  const selected = value.split(',').map((g) => g.trim()).filter(Boolean);
  const [isOpen, setIsOpen] = useState(false);
  const [openCategory, setOpenCategory] = useState<string | null>(null);
  const [previewGenre, setPreviewGenre] = useState<GenreInfo | null>(null);

  const toggle = (genre: string) => {
    const next = selected.includes(genre) ? selected.filter((g) => g !== genre) : [...selected, genre];
    onChange(next.join(', '));
  };

  const toggleCategory = (cat: typeof MUSIC_GENRES[number]) => {
    const opening = openCategory !== cat.category;
    setOpenCategory(opening ? cat.category : null);
    setPreviewGenre(opening ? cat.genres[0] : null);
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-full flex items-center justify-between gap-3 bg-[#2a2a2a] text-left rounded-lg px-3 py-2.5 border border-[#3a3a3a] hover:border-[#6366f1] transition-colors"
      >
        {selected.length > 0 ? (
          <span className="flex flex-wrap gap-1">
            {selected.map((g) => (
              <span key={g} className="text-xs px-2 py-0.5 rounded-full bg-[#6366f1]/20 text-[#6366f1]">{g}</span>
            ))}
          </span>
        ) : (
          <span className="text-gray-500 text-sm">Choisir des styles...</span>
        )}
        <span className="text-xs text-[#6366f1] flex-shrink-0">Modifier</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/70 z-[60] flex items-center justify-center p-4">
          <div className="bg-[#1a1a1a] rounded-2xl w-full max-w-lg max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-[#2a2a2a] flex-shrink-0">
              <div>
                <h2 className="text-lg font-bold text-white">Styles musicaux</h2>
                {selected.length > 0 && (
                  <p className="text-[#6366f1] text-xs mt-0.5">
                    {selected.length} sélectionné{selected.length !== 1 ? 's' : ''}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-[#2a2a2a] flex items-center justify-center text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto flex-1 divide-y divide-[#2a2a2a]">
              {MUSIC_GENRES.map((cat) => {
                const isOpenCat = openCategory === cat.category;
                const selectedInCat = cat.genres.filter((g) => selected.includes(g.name));
                return (
                  <div key={cat.category}>
                    <button
                      type="button"
                      onClick={() => toggleCategory(cat)}
                      className="w-full flex items-center justify-between px-5 py-3 text-left hover:bg-black/20 transition-colors"
                    >
                      <span className="text-sm text-gray-300 font-medium">
                        {cat.category}
                        {selectedInCat.length > 0 && (
                          <span className="text-[#6366f1] ml-2">
                            {selectedInCat.length} sélectionné{selectedInCat.length !== 1 ? 's' : ''}
                          </span>
                        )}
                      </span>
                      <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform flex-shrink-0 ${isOpenCat ? 'rotate-180' : ''}`} />
                    </button>
                    {isOpenCat && (
                      <div className="px-5 pb-4">
                        <div className="flex flex-wrap gap-1.5 mb-3">
                          {cat.genres.map((g) => {
                            const active = selected.includes(g.name);
                            return (
                              <button
                                key={g.name}
                                type="button"
                                onMouseEnter={() => setPreviewGenre(g)}
                                onClick={() => { toggle(g.name); setPreviewGenre(g); }}
                                className={`text-xs px-2.5 py-1 rounded-full transition-colors ${
                                  active ? 'bg-[#6366f1] text-white' : 'bg-[#2a2a2a] text-gray-400 hover:text-white'
                                }`}
                              >
                                {g.emoji} {g.name}
                              </button>
                            );
                          })}
                        </div>
                        {previewGenre && (
                          <div className="flex items-start gap-3 bg-[#2a2a2a] rounded-lg p-3">
                            <span className="text-2xl flex-shrink-0">{previewGenre.emoji}</span>
                            <div>
                              <p className="text-white text-sm font-medium">{previewGenre.name}</p>
                              <p className="text-gray-400 text-xs mt-0.5">{previewGenre.description}</p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="p-4 border-t border-[#2a2a2a] flex-shrink-0">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-full bg-[#6366f1] text-white py-2.5 rounded-xl font-medium hover:bg-[#5558e3] transition-colors"
              >
                Terminé
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
