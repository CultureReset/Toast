'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import { useSession } from '@/lib/session';
import type { Order, ReportOverview } from '@/lib/types';
import { Badge, Button, EmptyState, LoadingRows, Skeleton, statusTone } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/dashboard/Shell';
import { ChartFrame, HourlyChart, RankedBars, SalesTrendChart } from '@/components/dashboard/charts';
import { RangePicker, StatTile, rangeToQuery, type RangeValue } from '@/components/dashboard/widgets';
import { formatCurrency, formatNumber, humanize, timeAgo } from '@/lib/utils';

export default function OverviewPage() {
  const { user, restaurant } = useSession();
  const [range, setRange] = useState<RangeValue>('30d');

  const q = useMemo(() => {
    const { from, to } = rangeToQuery(range);
    return `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`;
  }, [range]);

  const { data: overview, isLoading } = useSWR<ReportOverview>(`/reports/overview?${q}`, fetcher, {
    refreshInterval: 60_000,
  });
  const { data: byDay } = useSWR<{ date: string; salesCents: number; orders: number }[]>(
    `/reports/sales-by-day?${q}`,
    fetcher,
  );
  const { data: byHour } = useSWR<{ hour: number; salesCents: number }[]>(
    `/reports/sales-by-hour?${q}`,
    fetcher,
  );
  const { data: openOrders, isLoading: ordersLoading } = useSWR<Order[]>(
    '/orders?openOnly=true&perPage=8',
    fetcher,
    { refreshInterval: 20_000 },
  );

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  }, []);

  return (
    <>
      <PageHeader
        title={`${greeting}, ${user?.firstName ?? ''}`}
        description={restaurant ? `${restaurant.name} · ${humanize(restaurant.serviceModel)}` : undefined}
        actions={
          <>
            <RangePicker value={range} onChange={setRange} />
            <Link href="/dashboard/reports">
              <Button variant="outline" icon={<Icon.Chart size={16} />}>
                Reports
              </Button>
            </Link>
          </>
        }
      />

      {/* ---- Headline metrics ---- */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {isLoading || !overview ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <StatTile
              label="Net sales"
              value={formatCurrency(overview.netSalesCents)}
              delta={overview.salesChangePercent}
              hint="vs previous period"
              icon={<Icon.Chart size={18} />}
            />
            <StatTile
              label="Orders"
              value={formatNumber(overview.orderCount)}
              delta={overview.orderChangePercent}
              hint="vs previous period"
              icon={<Icon.Receipt size={18} />}
            />
            <StatTile
              label="Average check"
              value={formatCurrency(overview.averageCheckCents)}
              hint={`${formatNumber(overview.guestCount)} guests served`}
              icon={<Icon.User size={18} />}
            />
            <StatTile
              label="Tips collected"
              value={formatCurrency(overview.tipsCents)}
              hint={`${overview.staffOnShift} on shift now`}
              icon={<Icon.Card size={18} />}
            />
          </>
        )}
      </div>

      {/* ---- Charts ---- */}
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartFrame
            title="Net sales over time"
            subtitle="Closed checks, by service day"
            height={280}
          >
            {byDay ? <SalesTrendChart data={byDay} /> : <Skeleton className="h-full w-full" />}
          </ChartFrame>
        </div>

        <ChartFrame title="Best sellers" subtitle="By sales in this range" height={280}>
          <div className="h-full overflow-y-auto pr-1 scrollbar-thin">
            <RankedBars
              data={(overview?.topItems ?? []).map((item) => ({
                label: item.name,
                value: item.salesCents,
                meta: `· ${item.quantity} sold`,
              }))}
            />
          </div>
        </ChartFrame>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartFrame title="Sales by hour" subtitle="Where the rush actually lands" height={240}>
            {byHour ? <HourlyChart data={byHour} /> : <Skeleton className="h-full w-full" />}
          </ChartFrame>
        </div>

        {/* ---- Open checks ---- */}
        <section className="card">
          <div className="flex items-center justify-between gap-3 border-b border-ink-200 px-5 py-4">
            <div>
              <h3 className="text-[15px] font-bold text-ink-950">Open checks</h3>
              <p className="mt-0.5 text-[12px] text-ink-500">
                {overview?.openOrders ?? 0} live on the floor
              </p>
            </div>
            <Link href="/dashboard/orders" className="text-[12px] font-bold text-flame-600 hover:underline">
              View all
            </Link>
          </div>

          {ordersLoading ? (
            <LoadingRows rows={4} />
          ) : openOrders && openOrders.length > 0 ? (
            <ul className="divide-y divide-ink-100">
              {openOrders.slice(0, 6).map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/dashboard/orders?order=${order.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-ink-50"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-bold text-ink-950">
                        #{order.orderNumber}
                        {order.table && <span className="ml-1.5 text-ink-500">· Table {order.table.name}</span>}
                      </p>
                      <p className="mt-0.5 truncate text-[12px] text-ink-500">
                        {order.server ? `${order.server.firstName} · ` : ''}
                        {timeAgo(order.openedAt)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-[13px] font-bold text-ink-950">{formatCurrency(order.totalCents)}</p>
                      <Badge tone={statusTone(order.status)} className="mt-0.5">
                        {humanize(order.status)}
                      </Badge>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              title="Nothing open"
              description="Every check is settled. New orders will show up here as they open."
              icon={<Icon.Receipt size={34} />}
            />
          )}
        </section>
      </div>

      {/* ---- Quick links ---- */}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { href: '/dashboard/menus', label: 'Edit the menu', icon: <Icon.Book size={18} />, blurb: 'Prices, items, modifiers' },
          { href: '/dashboard/team', label: 'Manage the team', icon: <Icon.Users size={18} />, blurb: 'Roles, rates, PINs' },
          { href: '/dashboard/floor', label: 'Floor plan', icon: <Icon.Grid size={18} />, blurb: 'Tables and sections' },
          { href: '/dashboard/settings', label: 'Settings', icon: <Icon.Settings size={18} />, blurb: 'Tax, discounts, hours' },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group card flex items-center gap-3 p-4 transition-colors hover:border-flame-300 hover:bg-flame-50"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink-950 text-white">
              {link.icon}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[14px] font-bold text-ink-950">{link.label}</span>
              <span className="block truncate text-[12px] text-ink-500">{link.blurb}</span>
            </span>
            <Icon.ChevronRight
              size={16}
              className="ml-auto shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        ))}
      </div>
    </>
  );
}
