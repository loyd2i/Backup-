'use client';

import { useState } from 'react';
import {
  Sparkles, Search, Music, MessageSquare, Share2, Building2, Calendar,
  Palette, Users, Settings, ChevronLeft, ChevronRight, X,
} from 'lucide-react';

interface Step {
  icon: React.ElementType;
  title: string;
  description: string;
}

const ARTIST_STEPS: Step[] = [
  {
    icon: Sparkles,
    title: 'Bienvenue sur Studiolib',
    description: "La plateforme qui connecte artistes et studios d'enregistrement. On vous montre les bases en quelques étapes.",
  },
  {
    icon: Search,
    title: 'Trouvez votre studio',
    description: "Depuis l'accueil, cherchez un studio par ville ou par style, consultez sa fiche et réservez un créneau en quelques clics.",
  },
  {
    icon: Music,
    title: 'Vos créations',
    description: "Retrouvez vos morceaux travaillés en studio, leurs versions, et partagez-les via Onelib sous forme de fiche artiste publique.",
  },
  {
    icon: MessageSquare,
    title: 'Restez informé',
    description: 'La Messagerie vous relie directement aux studios. Activez les notifications pour ne manquer ni rappel de rendez-vous ni réponse.',
  },
  {
    icon: Share2,
    title: 'Et bien plus',
    description: 'Forum Son pour échanger avec la communauté, E-Studio pour les sessions à distance, Marketplace pour samples et instrus.',
  },
];

const STUDIO_STEPS: Step[] = [
  {
    icon: Building2,
    title: 'Bienvenue sur Studiolib',
    description: 'La plateforme qui vous connecte aux artistes à la recherche d\'un studio. On vous montre les bases en quelques étapes.',
  },
  {
    icon: Calendar,
    title: 'Tableau de bord & rendez-vous',
    description: 'Suivez vos réservations, votre planning et votre portefeuille depuis le tableau de bord.',
  },
  {
    icon: Palette,
    title: 'Personnalisez votre vitrine',
    description: "Depuis votre fiche, ajoutez vos photos, une couleur qui vous ressemble et un fond d'écran personnalisé, visibles des artistes.",
  },
  {
    icon: Users,
    title: 'Projets clients',
    description: 'Retrouvez les morceaux travaillés avec chaque artiste et échangez avec eux depuis Messages Clients.',
  },
  {
    icon: Settings,
    title: 'Réglages & paiement',
    description: 'Renseignez vos informations légales et vos coordonnées de paiement pour percevoir vos gains en toute sérénité.',
  },
];

interface Props {
  isStudioMode: boolean;
  onClose: () => void;
}

export default function OnboardingTour({ isStudioMode, onClose }: Props) {
  const steps = isStudioMode ? STUDIO_STEPS : ARTIST_STEPS;
  const [stepIndex, setStepIndex] = useState(0);
  const isLast = stepIndex === steps.length - 1;
  const step = steps[stepIndex];
  const Icon = step.icon;

  return (
    <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4">
      <div className="bg-[#1a1a1a] rounded-2xl w-full max-w-md border border-[#2a2a2a] overflow-hidden">
        <div className="flex justify-end p-3">
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white p-1 rounded-lg transition-colors"
            aria-label="Fermer le didacticiel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-8 pb-2 text-center">
          <div className="w-16 h-16 mx-auto mb-5 rounded-2xl bg-[#6366f1]/15 flex items-center justify-center">
            <Icon className="w-8 h-8 text-[#6366f1]" />
          </div>
          <h2 className="text-white text-xl font-bold mb-2">{step.title}</h2>
          <p className="text-gray-400 text-sm leading-relaxed min-h-[60px]">{step.description}</p>
        </div>

        <div className="flex items-center justify-center gap-1.5 py-4">
          {steps.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-all ${
                i === stepIndex ? 'w-6 bg-[#6366f1]' : 'w-1.5 bg-[#3a3a3a]'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-3 p-5 pt-0">
          {stepIndex > 0 ? (
            <button
              onClick={() => setStepIndex((i) => i - 1)}
              className="px-4 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-[#2a2a2a] transition-colors flex items-center gap-1 text-sm"
            >
              <ChevronLeft className="w-4 h-4" /> Précédent
            </button>
          ) : (
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-[#2a2a2a] transition-colors text-sm"
            >
              Passer
            </button>
          )}
          <button
            onClick={() => (isLast ? onClose() : setStepIndex((i) => i + 1))}
            className="flex-1 bg-[#6366f1] hover:bg-[#5558e3] text-white px-4 py-2.5 rounded-xl font-medium transition-colors flex items-center justify-center gap-1 text-sm"
          >
            {isLast ? "C'est parti !" : 'Suivant'}
            {!isLast && <ChevronRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
