import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(cents: number | null | undefined, currency = 'USD') {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format((cents ?? 0) / 100);
}

/** Compact money for tiles and axes: $12.4k, $1.2M. */
export function formatCompactCurrency(cents: number | null | undefined) {
  const dollars = (cents ?? 0) / 100;
  if (Math.abs(dollars) >= 1_000_000) return `$${(dollars / 1_000_000).toFixed(1)}M`;
  if (Math.abs(dollars) >= 1_000) return `$${(dollars / 1_000).toFixed(1)}k`;
  return `$${dollars.toFixed(0)}`;
}

export function formatNumber(value: number | null | undefined) {
  return new Intl.NumberFormat('en-US').format(value ?? 0);
}

export function formatDate(value: string | Date | null | undefined, style: 'short' | 'long' | 'time' | 'datetime' = 'short') {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '—';

  const options: Record<typeof style, Intl.DateTimeFormatOptions> = {
    short: { month: 'short', day: 'numeric', year: 'numeric' },
    long: { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' },
    time: { hour: 'numeric', minute: '2-digit' },
    datetime: { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' },
  };
  return new Intl.DateTimeFormat('en-US', options[style]).format(date);
}

/** "4m ago", "2h ago" — for live tickets and activity feeds. */
export function timeAgo(value: string | Date | null | undefined) {
  if (!value) return '—';
  const date = typeof value === 'string' ? new Date(value) : value;
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function initials(firstName?: string | null, lastName?: string | null) {
  return `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase() || '?';
}

/** Words that are acronyms in this domain and must not be title-cased. */
const ACRONYMS = new Set(['POS', 'KDS', 'SMS', 'ID', 'PLU', 'SKU', 'QSR', 'PIN', 'COGS', 'API']);

/** Turns SCREAMING_SNAKE enum values into "Screaming snake", keeping acronyms. */
export function humanize(value: string | null | undefined) {
  if (!value) return '—';
  return value
    .split('_')
    .map((word, i) => {
      const upper = word.toUpperCase();
      if (ACRONYMS.has(upper)) return upper;
      const lower = word.toLowerCase();
      return i === 0 ? lower.charAt(0).toUpperCase() + lower.slice(1) : lower;
    })
    .join(' ');
}

export function centsFromInput(value: string): number {
  const parsed = Number.parseFloat(value.replace(/[^0-9.-]/g, ''));
  return Number.isNaN(parsed) ? 0 : Math.round(parsed * 100);
}

export function dollarsFromCents(cents: number | null | undefined): string {
  return ((cents ?? 0) / 100).toFixed(2);
}
