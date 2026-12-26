import type { Metadata } from 'next';
import MentionsLegalesPage from '@/components/legal/mentions-legales-page';

export const metadata: Metadata = {
  title: 'Mentions légales | Studiolib',
  description: "Mentions légales de Studiolib.",
};

export default function Page() {
  return <MentionsLegalesPage />;
}
