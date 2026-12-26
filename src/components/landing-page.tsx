'use client';

import { Calendar, Music, Share2, ShoppingBag, Headphones, Sparkles } from 'lucide-react';
import Logo from './logo';

interface Props {
  onLogin: () => void;
  onRegister: () => void;
  onExploreStudios: () => void;
}

const FEATURES = [
  {
    icon: Calendar,
    title: 'Réservation de studios',
    description: "Trouvez un studio disponible près de chez vous et réservez un créneau en quelques clics, en présentiel ou à distance avec E-Studio.",
  },
  {
    icon: Music,
    title: 'Vos créations organisées',
    description: "Centralisez vos morceaux, versions et retours dans un seul espace, privé ou partagé avec vos collaborateurs.",
  },
  {
    icon: Share2,
    title: 'Onelib, votre distribution',
    description: "Créez une fiche publique pour chaque sortie, créditez vos collaborateurs et demandez la distribution vers les plateformes de streaming.",
  },
  {
    icon: ShoppingBag,
    title: 'Marketplace',
    description: "Vendez ou achetez des sample packs et instrumentales entre artistes.",
  },
];

const STEPS = [
  { title: 'Créez votre compte', description: 'En tant qu\'artiste ou studio, en moins d\'une minute.' },
  { title: 'Réservez ou publiez vos disponibilités', description: 'Trouvez un studio, ou ouvrez votre agenda si vous en gérez un.' },
  { title: 'Gérez tout depuis Studiolib', description: 'Créations, rendez-vous, distribution, messagerie : un seul espace.' },
];

export default function LandingPage({ onLogin, onRegister, onExploreStudios }: Props) {
  return (
    <div className="min-h-screen bg-[#121212] text-white">
      {/* Header */}
      <header className="border-b border-[#2a2a2a]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Logo variant="text" size="sm" />
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={onLogin}
              className="text-gray-300 hover:text-white text-sm font-medium px-3 py-2 transition-colors"
            >
              Se connecter
            </button>
            <button
              onClick={onRegister}
              className="bg-[#6366f1] hover:bg-[#5558e3] text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            >
              Créer un compte
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-16 pb-14 text-center">
        <div className="inline-flex items-center gap-1.5 bg-[#1a1a1a] border border-[#2a2a2a] rounded-full px-3 py-1 text-xs text-gray-400 mb-6">
          <Sparkles className="w-3.5 h-3.5 text-[#818cf8]" />
          Pour les artistes et les studios indépendants
        </div>
        <h1 className="text-3xl sm:text-5xl font-bold leading-tight mb-5">
          Réservez un studio, gérez vos créations,<br className="hidden sm:block" /> distribuez votre musique.
        </h1>
        <p className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto mb-8">
          Studiolib rassemble la réservation de sessions studio, l&apos;organisation de vos morceaux
          et leur distribution sur les plateformes de streaming, au même endroit.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={onRegister}
            className="w-full sm:w-auto bg-[#6366f1] hover:bg-[#5558e3] text-white font-medium px-6 py-3 rounded-lg transition-colors"
          >
            Créer un compte gratuitement
          </button>
          <button
            onClick={onExploreStudios}
            className="w-full sm:w-auto bg-[#1a1a1a] hover:bg-[#222] border border-[#2a2a2a] text-white font-medium px-6 py-3 rounded-lg transition-colors"
          >
            Découvrir les studios
          </button>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-5"
            >
              <div className="w-10 h-10 rounded-xl bg-[#6366f1]/15 flex items-center justify-center mb-4">
                <feature.icon className="w-5 h-5 text-[#818cf8]" />
              </div>
              <h3 className="text-white font-semibold mb-1.5">{feature.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-14">
        <h2 className="text-2xl font-bold text-center mb-10">Comment ça marche</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {STEPS.map((step, i) => (
            <div key={step.title} className="text-center">
              <div className="w-9 h-9 rounded-full bg-[#6366f1] text-white font-semibold flex items-center justify-center mx-auto mb-4">
                {i + 1}
              </div>
              <h3 className="text-white font-semibold mb-1.5">{step.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA final */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-14 text-center">
        <div className="bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl p-10">
          <Headphones className="w-8 h-8 text-[#818cf8] mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-3">Prêt à commencer ?</h2>
          <p className="text-gray-400 mb-6">Rejoignez Studiolib, c&apos;est gratuit.</p>
          <button
            onClick={onRegister}
            className="bg-[#6366f1] hover:bg-[#5558e3] text-white font-medium px-6 py-3 rounded-lg transition-colors"
          >
            Créer un compte
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#2a2a2a] py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col items-center gap-4">
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            {[
              { href: '/mentions-legales', label: 'Mentions légales' },
              { href: '/cgu', label: 'CGU' },
              { href: '/cgv', label: 'CGV' },
              { href: '/confidentialite', label: 'Confidentialité' },
            ].map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-gray-600 hover:text-gray-400 text-xs transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
          <p className="text-gray-600 text-xs">Studiolib</p>
        </div>
      </footer>
    </div>
  );
}
