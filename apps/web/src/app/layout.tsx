import type { Metadata, Viewport } from 'next';
import { SessionProvider } from '@/lib/session';
import { Toaster } from '@/components/ui';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Toast — The all-in-one restaurant platform',
    template: '%s · Toast',
  },
  description:
    'Point of sale, online ordering, payments, payroll and analytics built for restaurants. Run your whole operation on one platform.',
  openGraph: {
    title: 'Toast — The all-in-one restaurant platform',
    description:
      'Point of sale, online ordering, payments, payroll and analytics built for restaurants.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#ff4c00',
  width: 'device-width',
  initialScale: 1,
  // The dashboard pins a bottom bar, so the page has to reach under the
  // home indicator and pad itself back out with the safe-area inset.
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SessionProvider>
          {children}
          <Toaster />
        </SessionProvider>
      </body>
    </html>
  );
}
