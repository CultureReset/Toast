import type { Metadata } from 'next';
import { LegalPage } from '@/components/marketing/LegalPage';

export const metadata: Metadata = { title: 'Terms of Service' };

export default function Page() {
  return <LegalPage document="terms" />;
}
