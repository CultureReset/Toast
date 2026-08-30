'use client';

import type { ReactNode } from 'react';
import { Icon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

/**
 * Headline metric tile. The value is the hero — the delta is secondary and
 * always carries a direction arrow, so the change is never color-alone.
 */
export function StatTile({
  label,
  value,
  delta,
  hint,
  icon,
  footer,
}: {
  label: string;
  value: string;
  delta?: number | null;
  hint?: string;
  icon?: ReactNode;
  footer?: ReactNode;
}) {
  const up = (delta ?? 0) >= 0;

  return (
    <div className="card p-3.5 sm:p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[10.5px] font-bold uppercase tracking-wide text-ink-500 sm:text-[11px]">{label}</p>
        {icon && <span className="hidden text-ink-300 sm:block">{icon}</span>}
      </div>

      <p className="mt-2 text-[20px] font-extrabold leading-none tracking-tight text-ink-950 sm:text-[26px]">{value}</p>

      <div className="mt-2 flex items-center gap-2">
        {delta !== undefined && delta !== null && (
          <span
            className={cn(
              'inline-flex items-center gap-0.5 text-[12px] font-bold',
              up ? 'text-sage-600' : 'text-danger-600',
            )}
          >
            {up ? <Icon.ArrowUp size={13} strokeWidth={2.6} /> : <Icon.ArrowDown size={13} strokeWidth={2.6} />}
            {Math.abs(delta)}%
          </span>
        )}
        {hint && <span className="text-[12px] text-ink-500">{hint}</span>}
      </div>

      {footer && <div className="mt-3">{footer}</div>}
    </div>
  );
}

/** Preset ranges shared by the overview and the reports screens. */
export const RANGES = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
] as const;

export type RangeValue = (typeof RANGES)[number]['value'];

const RANGE_DAYS: Record<RangeValue, number> = { today: 0, '7d': 6, '30d': 29, '90d': 89 };

/**
 * Resolves a preset to a day-aligned window.
 *
 * Both bounds are snapped to day boundaries deliberately: these strings become
 * SWR cache keys, and a `to` of "right now" would produce a different key on
 * every render, so the request would restart forever and the data would never
 * settle. Day alignment is also what a sales report actually means.
 */
export function rangeToQuery(range: RangeValue) {
  const from = new Date();
  from.setDate(from.getDate() - RANGE_DAYS[range]);
  from.setHours(0, 0, 0, 0);

  const to = new Date();
  to.setHours(23, 59, 59, 999);

  return { from: from.toISOString(), to: to.toISOString() };
}

export function RangePicker({
  value,
  onChange,
}: {
  value: RangeValue;
  onChange: (value: RangeValue) => void;
}) {
  return (
    <div className="inline-flex rounded-lg border border-ink-200 bg-white p-0.5" role="group" aria-label="Date range">
      {RANGES.map((range) => (
        <button
          key={range.value}
          onClick={() => onChange(range.value)}
          aria-pressed={value === range.value}
          className={cn(
            'rounded-md px-3 py-1.5 text-[12px] font-bold transition-colors',
            value === range.value ? 'bg-ink-950 text-white' : 'text-ink-600 hover:text-ink-900',
          )}
        >
          {range.label}
        </button>
      ))}
    </div>
  );
}

/** Search box with the icon inside, used above every dashboard list. */
export function SearchInput({
  value,
  onChange,
  placeholder = 'Search…',
  className,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <div className={cn('relative', className)}>
      <Icon.Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-10 w-full rounded-lg border border-ink-300 bg-white pl-9 pr-3 text-sm text-ink-900 placeholder:text-ink-400 hover:border-ink-400 focus:border-flame-500 focus:outline-none focus:ring-2 focus:ring-flame-500/20"
      />
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  total,
  onChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) {
    return (
      <p className="border-t border-ink-100 px-4 py-3 text-[12px] text-ink-500">
        {total} {total === 1 ? 'result' : 'results'}
      </p>
    );
  }

  return (
    <div className="flex items-center justify-between gap-3 border-t border-ink-100 px-4 py-3">
      <p className="text-[12px] text-ink-500">
        Page {page} of {totalPages} · {total} results
      </p>
      <div className="flex gap-1">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="rounded-lg border border-ink-200 p-1.5 text-ink-600 transition-colors hover:bg-ink-50 disabled:opacity-40"
          aria-label="Previous page"
        >
          <Icon.ChevronLeft size={16} />
        </button>
        <button
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages}
          className="rounded-lg border border-ink-200 p-1.5 text-ink-600 transition-colors hover:bg-ink-50 disabled:opacity-40"
          aria-label="Next page"
        >
          <Icon.ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
