'use client';

import { useState, type ReactNode } from 'react';
import { HelpCircle, X } from 'lucide-react';

interface HelpTipProps {
  title: string;
  icon?: ReactNode;
  accent?: string;
  children: ReactNode;
  size?: 'sm' | 'md';
}

// Bouton d'aide contextuelle réutilisable : une bulle "?" qui ouvre une
// petite fenêtre explicative au-dessus du reste, sans jamais bloquer la
// page (l'utilisateur peut continuer à configurer pendant qu'elle est
// ouverte, ou la fermer d'un clic en dehors).
export default function HelpTip({ title, icon, accent = '#6366f1', children, size = 'md' }: HelpTipProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Aide"
        className={`inline-flex items-center justify-center rounded-full transition-colors ${
          size === 'sm' ? 'w-5 h-5' : 'w-7 h-7'
        }`}
        style={{ color: accent, backgroundColor: `${accent}1a` }}
      >
        <HelpCircle className={size === 'sm' ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5'} />
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/70 z-[60] flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="bg-[#1a1a1a] rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto border border-[#2a2a2a]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#2a2a2a] flex items-center justify-between sticky top-0 bg-[#1a1a1a]">
              <div className="flex items-center gap-3">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `${accent}1a`, color: accent }}
                >
                  {icon || <HelpCircle className="w-5 h-5" />}
                </div>
                <h3 className="text-white font-semibold">{title}</h3>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-gray-500 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-4 text-sm text-gray-300 leading-relaxed">{children}</div>
          </div>
        </div>
      )}
    </>
  );
}

// Petite ligne à puce stylée, pour éviter de ré-écrire le même balisage
// dans chaque contenu d'aide.
export function HelpPoint({ children }: { children: ReactNode }) {
  return (
    <p className="flex gap-2.5">
      <span className="text-[#6366f1] mt-1.5 flex-shrink-0">●</span>
      <span>{children}</span>
    </p>
  );
}
