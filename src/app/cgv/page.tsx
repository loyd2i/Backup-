import type { Metadata } from 'next';
import CgvPage from '@/components/legal/cgv-page';

export const metadata: Metadata = {
  title: 'Conditions Générales de Vente | Studiolib',
  description: 'Conditions Générales de Vente de Studiolib.',
};

export default function Page() {
  return <CgvPage />;
}
