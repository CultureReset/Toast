import Link from 'next/link';
import { cn } from '@/lib/utils';

/** Wordmark used across the marketing site, auth screens and the dashboard. */
export function Logo({
  className,
  variant = 'dark',
  href = '/',
}: {
  className?: string;
  variant?: 'dark' | 'light';
  href?: string | null;
}) {
  const content = (
    <span className={cn('inline-flex items-center gap-2 font-extrabold tracking-tight', className)}>
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-flame-500 text-white">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path
            d="M5 9.5h14v9a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18.5v-9Z"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path d="M8 9.5V6a4 4 0 1 1 8 0v3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
      <span className={cn('text-[19px]', variant === 'light' ? 'text-white' : 'text-ink-950')}>toast</span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} aria-label="Toast home">
      {content}
    </Link>
  );
}
