import type { Metadata } from 'next';
import ConfidentialitePage from '@/components/legal/confidentialite-page';

export const metadata: Metadata = {
  title: 'Politique de confidentialité | Studiolib',
  description: 'Politique de confidentialité de Studiolib.',
};

export default function Page() {
  return <ConfidentialitePage />;
}
