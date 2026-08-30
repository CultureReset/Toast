'use client';

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ReactNode } from 'react';
import { formatCompactCurrency, formatCurrency, formatNumber } from '@/lib/utils';

/**
 * Chart palette. Validated with the dataviz palette checker (light surface):
 * lightness band, chroma floor, CVD separation, normal-vision floor and
 * contrast vs surface all pass. Assign in this fixed order — never cycle.
 */
export const SERIES = ['#ff4c00', '#1f5fa9', '#17a673', '#c77700', '#7d4bc4'] as const;

const AXIS = { fill: '#64798d', fontSize: 11, fontWeight: 500 };
const GRID = '#eceff3';

/** Shared tooltip so hover reads the same on every chart. */
function ChartTooltip({
  active,
  payload,
  label,
  format,
}: {
  active?: boolean;
  payload?: { name?: string; value?: number; color?: string; dataKey?: string }[];
  label?: string;
  format: (value: number) => string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-ink-200 bg-white px-3 py-2 shadow-lg">
      {label && <p className="mb-1 text-[11px] font-bold uppercase tracking-wide text-ink-500">{label}</p>}
      {payload.map((entry) => (
        <p key={entry.dataKey ?? entry.name} className="flex items-center gap-2 text-[13px] text-ink-900">
          <span
            className="inline-block h-2 w-2 shrink-0 rounded-full"
            style={{ background: entry.color }}
            aria-hidden="true"
          />
          <span className="font-semibold">{format(entry.value ?? 0)}</span>
        </p>
      ))}
    </div>
  );
}

export function ChartFrame({
  title,
  subtitle,
  action,
  children,
  height = 260,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  height?: number;
}) {
  return (
    <section className="card p-5">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <h3 className="text-[15px] font-bold text-ink-950">{title}</h3>
          {subtitle && <p className="mt-0.5 text-[12px] text-ink-500">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div style={{ height }}>{children}</div>
    </section>
  );
}

/** Sales over time. One series, so the title names it and no legend is needed. */
export function SalesTrendChart({
  data,
}: {
  data: { date: string; salesCents: number; orders: number }[];
}) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -14 }}>
        <defs>
          <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={SERIES[0]} stopOpacity={0.22} />
            <stop offset="100%" stopColor={SERIES[0]} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis
          dataKey="date"
          tick={AXIS}
          tickLine={false}
          axisLine={false}
          minTickGap={28}
          tickFormatter={(value: string) => value.slice(5).replace('-', '/')}
        />
        <YAxis
          tick={AXIS}
          tickLine={false}
          axisLine={false}
          width={58}
          tickFormatter={(value: number) => formatCompactCurrency(value)}
        />
        <Tooltip
          cursor={{ stroke: '#b6c3cf', strokeWidth: 1 }}
          content={<ChartTooltip format={formatCurrency} />}
        />
        <Area
          type="monotone"
          dataKey="salesCents"
          stroke={SERIES[0]}
          strokeWidth={2}
          fill="url(#salesFill)"
          activeDot={{ r: 4.5, strokeWidth: 2, stroke: '#fff' }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

/** Sales by hour of day. Peak hour is emphasized rather than labeled on every bar. */
export function HourlyChart({ data }: { data: { hour: number; salesCents: number }[] }) {
  const trimmed = data.filter((d) => d.salesCents > 0);
  const source = trimmed.length > 0 ? trimmed : data.slice(8, 23);
  const peak = Math.max(...source.map((d) => d.salesCents), 0);

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={source} margin={{ top: 4, right: 4, bottom: 0, left: -14 }} barCategoryGap={2}>
        <CartesianGrid stroke={GRID} vertical={false} />
        <XAxis
          dataKey="hour"
          tick={AXIS}
          tickLine={false}
          axisLine={false}
          tickFormatter={(h: number) => (h === 0 ? '12a' : h < 12 ? `${h}a` : h === 12 ? '12p' : `${h - 12}p`)}
        />
        <YAxis
          tick={AXIS}
          tickLine={false}
          axisLine={false}
          width={58}
          tickFormatter={(value: number) => formatCompactCurrency(value)}
        />
        <Tooltip
          cursor={{ fill: 'rgba(100,121,141,0.07)' }}
          content={<ChartTooltip format={formatCurrency} />}
        />
        <Bar dataKey="salesCents" radius={[4, 4, 0, 0]}>
          {source.map((entry) => (
            <Cell
              key={entry.hour}
              fill={entry.salesCents === peak ? SERIES[0] : '#ffa270'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

/**
 * Ranked horizontal bars for a single measure (payment mix, channel mix, top items).
 * One hue — this encodes magnitude, not identity — with the value labeled directly.
 */
export function RankedBars({
  data,
  format = formatCurrency,
  emptyLabel = 'No data for this range',
}: {
  data: { label: string; value: number; meta?: string }[];
  format?: (value: number) => string;
  emptyLabel?: string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);

  if (data.length === 0) {
    return <p className="py-10 text-center text-[13px] text-ink-500">{emptyLabel}</p>;
  }

  return (
    <ul className="space-y-3">
      {data.map((row) => (
        <li key={row.label}>
          <div className="mb-1 flex items-baseline justify-between gap-3">
            <span className="truncate text-[13px] font-semibold text-ink-800">{row.label}</span>
            <span className="shrink-0 text-[13px] font-bold text-ink-950">
              {format(row.value)}
              {row.meta && <span className="ml-1.5 font-medium text-ink-500">{row.meta}</span>}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-ink-100">
            <div
              className="h-full rounded-full bg-flame-500"
              style={{ width: `${Math.max(2, (row.value / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Compact sparkline for stat tiles. */
export function Sparkline({ data }: { data: { salesCents: number }[] }) {
  if (data.length < 2) return null;
  return (
    <ResponsiveContainer width="100%" height={38}>
      <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <Area
          type="monotone"
          dataKey="salesCents"
          stroke={SERIES[0]}
          strokeWidth={2}
          fill={SERIES[0]}
          fillOpacity={0.1}
          dot={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export { formatNumber };
