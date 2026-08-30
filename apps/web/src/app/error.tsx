'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui';
import { Logo } from '@/components/marketing/Logo';

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    // eslint-disable-next-line no-console
    console.error(error);
  }, [error]);

  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="max-w-md text-center">
        <Logo href="/" className="mx-auto mb-8" />
        <h1 className="text-[30px] leading-tight">Something went wrong</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
          The page hit an unexpected error. Trying again usually clears it.
        </p>
        <Button size="lg" className="mt-8" onClick={reset}>
          Try again
        </Button>
      </div>
    </div>
  );
}
