import Link from 'next/link';
import { Logo } from '@/components/marketing/Logo';
import { Button } from '@/components/ui';

export default function NotFound() {
  return (
    <div className="grid min-h-screen place-items-center p-6">
      <div className="max-w-md text-center">
        <Logo href="/" className="mx-auto mb-8" />
        <p className="text-[13px] font-bold uppercase tracking-widest text-flame-600">404</p>
        <h1 className="mt-2 text-[32px] leading-tight">We could not find that page</h1>
        <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
          The link may be out of date, or the page may have moved.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link href="/">
            <Button size="lg" className="w-full sm:w-auto">Back to home</Button>
          </Link>
          <Link href="/dashboard">
            <Button size="lg" variant="outline" className="w-full sm:w-auto">Go to dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
