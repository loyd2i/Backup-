'use client';

import { useState } from 'react';
import { Palette, X } from 'lucide-react';
import { PageType } from '@/lib/store';
import { hexToRgba } from '@/lib/accent-color';

export interface GridNavItem {
  id: PageType;
  label: string;
  icon: React.ElementType;
  badge?: number;
}

interface ThemeAction {
  label: string;
  swatch: string;
  onClick: () => void;
}

// Légère teinte par page pour repérer chaque tuile d'un coup d'œil,
// plutôt que des carrés tous identiques - couleur purement décorative,
// sans lien avec le thème ou l'accent studio/artiste.
const TILE_COLORS: Partial<Record<PageType, string>> = {
  accueil: '#3b82f6',
  rendezvous: '#8b5cf6',
  creations: '#f59e0b',
  messagerie: '#10b981',
  reglages: '#64748b',
  forum: '#ec4899',
  'e-studio': '#06b6d4',
  onelib: '#a855f7',
  'onelib-kit': '#14b8a6',
  marketplace: '#ef4444',
};

interface Props {
  items: GridNavItem[];
  currentPage: PageType;
  isStudioMode?: boolean;
  onNavigate: (page: PageType) => void;
  // Tuile "Thème" en plus des pages de navigation - cycle le thème au clic
  // sans fermer le menu (contrairement aux autres tuiles), pour pouvoir
  // enchaîner les aperçus sans le rouvrir à chaque fois.
  themeAction?: ThemeAction;
}

// Bouton flottant façon "AssistiveTouch" iOS : un carré qui s'ouvre sur une
// grille d'icônes carrées plutôt que la barre d'onglets classique - pensé
// pour mobile (voir Réglages > Apparence > Navigation), la sidebar desktop
// n'est jamais concernée.
export default function MobileGridNav({ items, currentPage, isStudioMode = false, onNavigate, themeAction }: Props) {
  const [open, setOpen] = useState(false);
  const accent = isStudioMode ? '#f59e0b' : '#6366f1';

  const handleSelect = (page: PageType) => {
    onNavigate(page);
    setOpen(false);
  };

  return (
    <>
      {open && (
        <div
          className="lg:hidden fixed inset-0 bg-black/60 z-40"
          onClick={() => setOpen(false)}
        />
      )}

      {open && (
        <div className="lg:hidden fixed inset-x-6 bottom-24 z-50 tab-fade-in">
          <div className="bg-[#1a1a1a]/55 backdrop-blur-2xl backdrop-saturate-150 border border-[#2a2a2a] rounded-3xl p-5 shadow-2xl max-w-sm mx-auto">
            <div className="grid grid-cols-3 gap-4">
              {items.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                const tileColor = TILE_COLORS[item.id] ?? accent;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleSelect(item.id)}
                    className="flex flex-col items-center gap-1.5"
                  >
                    <span
                      className={`relative w-[3.75rem] h-[3.75rem] rounded-2xl flex items-center justify-center transition-colors grid-tile ${isActive ? 'btn-glass' : ''}`}
                      style={{ backgroundColor: hexToRgba(tileColor, isActive ? 0.32 : 0.16) }}
                    >
                      <Icon className={`w-[1.625rem] h-[1.625rem] ${isActive ? 'text-white stroke-[2.5]' : 'text-gray-200'}`} />
                      {!!item.badge && item.badge > 0 && (
                        <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-[#ef4444] text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                          {item.badge > 9 ? '9+' : item.badge}
                        </span>
                      )}
                    </span>
                    <span className={`text-[11px] text-center leading-tight ${isActive ? 'text-white font-medium' : 'text-gray-400'}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
              {themeAction && (
                <button
                  onClick={themeAction.onClick}
                  className="flex flex-col items-center gap-1.5"
                >
                  <span className="relative w-[3.75rem] h-[3.75rem] rounded-2xl flex items-center justify-center bg-[#2a2a2a] transition-colors grid-tile">
                    <Palette className="w-[1.625rem] h-[1.625rem] text-gray-200" />
                    <span
                      className="absolute bottom-1.5 right-1.5 w-2.5 h-2.5 rounded-full border border-[#1a1a1a]"
                      style={{ background: themeAction.swatch }}
                    />
                  </span>
                  <span className="text-[11px] text-center leading-tight text-gray-400">{themeAction.label}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((v) => !v)}
        className="lg:hidden fixed bottom-6 right-6 z-50 w-14 h-14 rounded-2xl bg-[#1a1a1a]/55 backdrop-blur-2xl backdrop-saturate-150 border border-[#3a3a3a] shadow-2xl flex items-center justify-center active:scale-95 transition-transform"
        aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
      >
        {open ? (
          <X className="w-6 h-6 text-white" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/logo-icon.png" alt="Studiolib" width={30} height={30} className="rounded-lg" />
        )}
      </button>
    </>
  );
}
