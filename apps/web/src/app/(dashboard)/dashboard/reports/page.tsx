'use client';

import { useMemo, useState } from 'react';
import useSWR from 'swr';
import { fetcher } from '@/lib/api';
import type { ReportOverview } from '@/lib/types';
import { Card, EmptyState, LoadingRows, Skeleton, Table, Tabs, Td, Th } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/dashboard/Shell';
import { ChartFrame, HourlyChart, RankedBars, SalesTrendChart } from '@/components/dashboard/charts';
import { RangePicker, StatTile, rangeToQuery, type RangeValue } from '@/components/dashboard/widgets';
import { formatCurrency, formatNumber, humanize } from '@/lib/utils';

type Tab = 'sales' | 'products' | 'labor' | 'servers' | 'channels';

interface ProductMixRow {
  menuItemId: string | null;
  name: string;
  group: string;
  quantity: number;
  salesCents: number;
  costCents: number;
  marginCents: number;
  marginPercent: number;
  mixPercent: number;
}

interface LaborReport {
  employees: { userId: string; name: string; hours: number; laborCostCents: number; tipsCents: number }[];
  totals: { hours: number; laborCostCents: number; salesCents: number; laborPercent: number };
}

interface ServerRow {
  serverId: string | null;
  name: string;
  checks: number;
  salesCents: number;
  tipsCents: number;
  guests: number;
  averageCheckCents: number;
}

interface ChannelReport {
  byChannel: { channel: string; orders: number; salesCents: number }[];
  byType: { type: string; orders: number; salesCents: number }[];
}

export default function ReportsPage() {
  const [range, setRange] = useState<RangeValue>('30d');
  const [tab, setTab] = useState<Tab>('sales');

  const { from, to } = useMemo(() => rangeToQuery(range), [range]);
  const q = useMemo(
    () => `from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
    [from, to],
  );

  const { data: overview } = useSWR<ReportOverview>(`/reports/overview?${q}`, fetcher);
  const { data: byDay } = useSWR<{ date: string; salesCents: number; orders: number }[]>(
    `/reports/sales-by-day?${q}`,
    fetcher,
  );
  const { data: byHour } = useSWR<{ hour: number; salesCents: number }[]>(`/reports/sales-by-hour?${q}`, fetcher);
  const { data: productMix } = useSWR<ProductMixRow[]>(
    tab === 'products' ? `/reports/product-mix?${q}` : null,
    fetcher,
  );
  const { data: labor } = useSWR<LaborReport>(tab === 'labor' ? `/reports/labor?${q}` : null, fetcher);
  const { data: servers } = useSWR<ServerRow[]>(tab === 'servers' ? `/reports/servers?${q}` : null, fetcher);
  const { data: channels } = useSWR<ChannelReport>(tab === 'channels' ? `/reports/channels?${q}` : null, fetcher);
  const { data: payments } = useSWR<{ method: string; count: number; amountCents: number; tipCents: number }[]>(
    `/reports/payments?${q}`,
    fetcher,
  );

  return (
    <>
      <PageHeader
        title="Reports"
        description="Sales, product mix, labor and payments — all from the same ledger."
        actions={<RangePicker value={range} onChange={setRange} />}
      />

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {!overview ? (
          Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)
        ) : (
          <>
            <StatTile
              label="Gross sales"
              value={formatCurrency(overview.grossSalesCents)}
              delta={overview.salesChangePercent}
              hint="vs previous period"
            />
            <StatTile
              label="Net sales"
              value={formatCurrency(overview.netSalesCents)}
              hint={`${formatCurrency(overview.taxCents)} tax collected`}
            />
            <StatTile
              label="Discounts"
              value={formatCurrency(overview.discountsCents)}
              hint={`${formatNumber(overview.orderCount)} orders`}
            />
            <StatTile
              label="Tips"
              value={formatCurrency(overview.tipsCents)}
              hint={`${formatCurrency(overview.averageCheckCents)} average check`}
            />
          </>
        )}
      </div>

      <Tabs
        className="my-4"
        active={tab}
        onChange={setTab}
        tabs={[
          { value: 'sales', label: 'Sales' },
          { value: 'products', label: 'Product mix' },
          { value: 'labor', label: 'Labor' },
          { value: 'servers', label: 'Servers' },
          { value: 'channels', label: 'Channels' },
        ]}
      />

      {tab === 'sales' && (
        <div className="space-y-4">
          <ChartFrame title="Net sales over time" subtitle="Closed checks, by service day" height={300}>
            {byDay ? <SalesTrendChart data={byDay} /> : <Skeleton className="h-full w-full" />}
          </ChartFrame>

          <div className="grid gap-4 lg:grid-cols-2">
            <ChartFrame title="Sales by hour" subtitle="Averaged across the range" height={260}>
              {byHour ? <HourlyChart data={byHour} /> : <Skeleton className="h-full w-full" />}
            </ChartFrame>

            <ChartFrame title="Payment mix" subtitle="By tender type" height={260}>
              <div className="h-full overflow-y-auto pr-1 scrollbar-thin">
                <RankedBars
                  data={(payments ?? []).map((row) => ({
                    label: humanize(row.method),
                    value: row.amountCents,
                    meta: `· ${row.count}`,
                  }))}
                />
              </div>
            </ChartFrame>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <Card padded={false}>
          {!productMix ? (
            <LoadingRows rows={8} />
          ) : productMix.length === 0 ? (
            <EmptyState title="No sales in this range" icon={<Icon.Book size={34} />} />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Item</Th>
                  <Th>Group</Th>
                  <Th className="text-right">Qty</Th>
                  <Th className="text-right">Sales</Th>
                  <Th className="text-right">Cost</Th>
                  <Th className="text-right">Margin</Th>
                  <Th className="text-right">Mix</Th>
                </tr>
              </thead>
              <tbody>
                {productMix.map((row) => (
                  <tr key={`${row.menuItemId}-${row.name}`} className="transition-colors hover:bg-ink-50">
                    <Td primary label="Item" className="font-semibold text-ink-950">{row.name}</Td>
                    <Td label="Group" className="text-[13px] text-ink-500">{row.group}</Td>
                    <Td label="Qty" className="text-right">{formatNumber(row.quantity)}</Td>
                    <Td label="Sales" className="text-right font-bold text-ink-950">{formatCurrency(row.salesCents)}</Td>
                    <Td label="Cost" className="text-right text-ink-500">{formatCurrency(row.costCents)}</Td>
                    <Td label="Margin" className="text-right">
                      <span className="font-semibold">{formatCurrency(row.marginCents)}</span>
                      <span className="ml-1.5 text-[12px] text-ink-500">{row.marginPercent}%</span>
                    </Td>
                    <Td label="Mix" className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <div className="h-1.5 w-16 overflow-hidden rounded-full bg-ink-100">
                          <div
                            className="h-full rounded-full bg-flame-500"
                            style={{ width: `${Math.min(100, row.mixPercent * 4)}%` }}
                          />
                        </div>
                        <span className="w-10 text-[12px] text-ink-500">{row.mixPercent}%</span>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      )}

      {tab === 'labor' && (
        <>
          <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatTile label="Hours worked" value={String(labor?.totals.hours ?? 0)} />
            <StatTile label="Labor cost" value={formatCurrency(labor?.totals.laborCostCents)} />
            <StatTile label="Sales" value={formatCurrency(labor?.totals.salesCents)} />
            <StatTile
              label="Labor % of sales"
              value={`${labor?.totals.laborPercent ?? 0}%`}
              hint={(labor?.totals.laborPercent ?? 0) > 30 ? 'Above the 30% guideline' : 'Within target'}
            />
          </div>

          <Card padded={false}>
            {!labor ? (
              <LoadingRows rows={6} />
            ) : labor.employees.length === 0 ? (
              <EmptyState title="No shifts in this range" icon={<Icon.Clock size={34} />} />
            ) : (
              <Table>
                <thead>
                  <tr>
                    <Th>Employee</Th>
                    <Th className="text-right">Hours</Th>
                    <Th className="text-right">Labor cost</Th>
                    <Th className="text-right">Declared tips</Th>
                    <Th className="text-right">Effective rate</Th>
                  </tr>
                </thead>
                <tbody>
                  {labor.employees.map((row) => (
                    <tr key={row.userId} className="transition-colors hover:bg-ink-50">
                      <Td primary label="Employee" className="font-semibold text-ink-950">{row.name}</Td>
                      <Td label="Hours" className="text-right">{row.hours}</Td>
                      <Td label="Labor cost" className="text-right">{formatCurrency(row.laborCostCents)}</Td>
                      <Td label="Declared tips" className="text-right">{formatCurrency(row.tipsCents)}</Td>
                      <Td label="Effective rate" className="text-right font-semibold">
                        {row.hours > 0
                          ? `${formatCurrency(Math.round((row.laborCostCents + row.tipsCents) / row.hours))}/hr`
                          : '—'}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>
        </>
      )}

      {tab === 'servers' && (
        <Card padded={false}>
          {!servers ? (
            <LoadingRows rows={6} />
          ) : servers.length === 0 ? (
            <EmptyState title="No server activity in this range" icon={<Icon.Users size={34} />} />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Server</Th>
                  <Th className="text-right">Checks</Th>
                  <Th className="text-right">Guests</Th>
                  <Th className="text-right">Sales</Th>
                  <Th className="text-right">Average check</Th>
                  <Th className="text-right">Tips</Th>
                  <Th className="text-right">Tip %</Th>
                </tr>
              </thead>
              <tbody>
                {servers.map((row) => (
                  <tr key={row.serverId ?? row.name} className="transition-colors hover:bg-ink-50">
                    <Td primary label="Server" className="font-semibold text-ink-950">{row.name}</Td>
                    <Td label="Checks" className="text-right">{formatNumber(row.checks)}</Td>
                    <Td label="Guests" className="text-right">{formatNumber(row.guests)}</Td>
                    <Td label="Sales" className="text-right font-bold text-ink-950">{formatCurrency(row.salesCents)}</Td>
                    <Td label="Average check" className="text-right">{formatCurrency(row.averageCheckCents)}</Td>
                    <Td label="Tips" className="text-right">{formatCurrency(row.tipsCents)}</Td>
                    <Td label="Tip %" className="text-right">
                      {row.salesCents > 0 ? `${Math.round((row.tipsCents / row.salesCents) * 100)}%` : '—'}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      )}

      {tab === 'channels' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <ChartFrame title="Sales by channel" subtitle="Where the order came from" height={280}>
            <div className="h-full overflow-y-auto pr-1 scrollbar-thin">
              <RankedBars
                data={(channels?.byChannel ?? []).map((row) => ({
                  label: humanize(row.channel),
                  value: row.salesCents,
                  meta: `· ${row.orders}`,
                }))}
              />
            </div>
          </ChartFrame>
          <ChartFrame title="Sales by order type" subtitle="How the guest received it" height={280}>
            <div className="h-full overflow-y-auto pr-1 scrollbar-thin">
              <RankedBars
                data={(channels?.byType ?? []).map((row) => ({
                  label: humanize(row.type),
                  value: row.salesCents,
                  meta: `· ${row.orders}`,
                }))}
              />
            </div>
          </ChartFrame>
        </div>
      )}
    </>
  );
}
