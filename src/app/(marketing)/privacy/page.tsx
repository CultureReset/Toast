import type { Metadata } from 'next';
import { LegalPage } from '@/components/marketing/LegalPage';

export const metadata: Metadata = { title: 'Privacy Policy' };

export default function Page() {
  return <LegalPage document="privacy" />;
}
