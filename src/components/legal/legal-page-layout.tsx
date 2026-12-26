'use client';

import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

const LEGAL_LINKS = [
  { href: '/mentions-legales', label: 'Mentions légales' },
  { href: '/cgu', label: "Conditions d'utilisation" },
  { href: '/cgv', label: 'Conditions de vente' },
  { href: '/confidentialite', label: 'Confidentialité' },
];

// Met en évidence les informations encore à compléter (SIRET, adresse...)
// avant toute mise en ligne réelle - pour que ça ne passe pas inaperçu au
// milieu d'un texte juridique sinon définitif.
export function Pending({ children }: { children: React.ReactNode }) {
  return <span className="text-amber-400 bg-amber-400/10 px-1 rounded">{children}</span>;
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-white font-semibold text-base mb-2">{title}</h2>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

export default function LegalPageLayout({
  title,
  updatedAt,
  children,
}: {
  title: string;
  updatedAt: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#121212]">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <Link href="/" className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Retour à Studiolib
        </Link>

        <h1 className="text-2xl font-bold text-white mb-1">{title}</h1>
        <p className="text-gray-500 text-sm mb-8">Dernière mise à jour : {updatedAt}</p>

        <div className="text-gray-300 text-sm leading-relaxed space-y-6">
          {children}
        </div>

        <div className="mt-12 pt-6 border-t border-[#2a2a2a] flex flex-wrap gap-x-4 gap-y-2">
          {LEGAL_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-gray-500 hover:text-gray-300 text-xs transition-colors">
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
