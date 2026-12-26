import type { Metadata } from 'next';
import CguPage from '@/components/legal/cgu-page';

export const metadata: Metadata = {
  title: "Conditions Générales d'Utilisation | Studiolib",
  description: "Conditions Générales d'Utilisation de Studiolib.",
};

export default function Page() {
  return <CguPage />;
}
