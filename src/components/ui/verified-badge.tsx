import { BadgeCheck } from 'lucide-react';

// Signal de confiance : studio dont le SIRET affiché a été confirmé actif
// auprès de la base officielle des entreprises (voir
// /api/studios/[id]/verify-siret). Le badge disparaît automatiquement si le
// SIRET est ensuite modifié sans être re-vérifié (Studio.isVerified).
export default function VerifiedBadge({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <span title="Studio vérifié - SIRET confirmé actif auprès de la base officielle des entreprises">
      <BadgeCheck className={`text-[#6366f1] flex-shrink-0 ${className}`} aria-label="Studio vérifié" />
    </span>
  );
}
