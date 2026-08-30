'use client';

import useSWR from 'swr';
import { ApiError, api, fetcher } from '@/lib/api';
import type { Order } from '@/lib/types';
import { Badge, Button, EmptyState, LoadingRows, notify, statusTone } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/dashboard/Shell';
import { cn, humanize, timeAgo } from '@/lib/utils';

/** Minutes a ticket has been open — drives the urgency banding on each card. */
function minutesOpen(openedAt: string) {
  return Math.floor((Date.now() - new Date(openedAt).getTime()) / 60_000);
}

function urgency(minutes: number) {
  if (minutes >= 20) return { border: 'border-danger-600', label: 'Late', tone: 'danger' as const };
  if (minutes >= 12) return { border: 'border-[var(--color-amber-alt)]', label: 'Watch', tone: 'warning' as const };
  return { border: 'border-ink-200', label: 'On time', tone: 'success' as const };
}

export default function KitchenPage() {
  const { data, isLoading, mutate } = useSWR<Order[]>('/orders/kitchen', fetcher, {
    refreshInterval: 10_000,
  });

  async function advance(order: Order) {
    const next = order.status === 'READY' ? 'COMPLETED' : order.status === 'IN_PROGRESS' ? 'READY' : 'IN_PROGRESS';
    const fulfillment = next === 'READY' ? 'READY' : next === 'COMPLETED' ? 'FULFILLED' : 'PREPARING';

    try {
      await api.patch(`/orders/${order.id}`, { status: next, fulfillment });
      notify(`#${order.orderNumber} → ${humanize(next)}`);
      void mutate();
    } catch (caught) {
      notify(caught instanceof ApiError ? caught.message : 'Could not update the ticket', 'danger');
    }
  }

  const tickets = data ?? [];

  return (
    <>
      <PageHeader
        title="Kitchen display"
        description={`${tickets.length} active ${tickets.length === 1 ? 'ticket' : 'tickets'} · refreshes every 10 seconds`}
        actions={
          <Button variant="outline" icon={<Icon.Refresh size={16} />} onClick={() => void mutate()}>
            Refresh
          </Button>
        }
      />

      {isLoading ? (
        <LoadingRows rows={4} />
      ) : tickets.length === 0 ? (
        <div className="card">
          <EmptyState
            title="The rail is clear"
            description="Tickets appear here the moment a check is fired from the floor or an online order lands."
            icon={<Icon.Fire size={36} />}
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {tickets.map((ticket) => {
            const minutes = minutesOpen(ticket.openedAt);
            const state = urgency(minutes);
            const items = ticket.items.filter((item) => !item.voided);

            return (
              <article
                key={ticket.id}
                className={cn('flex flex-col rounded-xl border-2 bg-white', state.border)}
              >
                <header className="flex items-start justify-between gap-2 border-b border-ink-100 px-4 py-3">
                  <div>
                    <p className="text-[16px] font-extrabold text-ink-950">#{ticket.orderNumber}</p>
                    <p className="mt-0.5 text-[12px] text-ink-500">
                      {ticket.table ? `Table ${ticket.table.name}` : humanize(ticket.type)}
                      {ticket.server && ` · ${ticket.server.firstName}`}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge tone={state.tone}>{minutes}m</Badge>
                    <p className="mt-1 text-[11px] text-ink-400">{timeAgo(ticket.openedAt)}</p>
                  </div>
                </header>

                <ul className="flex-1 space-y-2.5 px-4 py-3">
                  {items.map((item) => (
                    <li key={item.id}>
                      <p className="text-[14px] font-bold leading-snug text-ink-950">
                        <span className="mr-1.5 inline-block min-w-[20px] rounded bg-ink-950 px-1 text-center text-[12px] text-white">
                          {item.quantity}
                        </span>
                        {item.name}
                      </p>
                      {item.modifiers.length > 0 && (
                        <ul className="ml-7 mt-1 space-y-0.5">
                          {item.modifiers.map((modifier) => (
                            <li key={modifier.id} className="text-[12px] font-medium text-flame-600">
                              + {modifier.name}
                            </li>
                          ))}
                        </ul>
                      )}
                      {item.notes && (
                        <p className="ml-7 mt-1 rounded bg-[#fdf0d9] px-2 py-1 text-[12px] font-semibold text-[var(--color-amber-alt)]">
                          {item.notes}
                        </p>
                      )}
                      {item.seatNumber != null && (
                        <p className="ml-7 mt-0.5 text-[11px] text-ink-400">Seat {item.seatNumber}</p>
                      )}
                    </li>
                  ))}
                </ul>

                {ticket.notes && (
                  <p className="mx-4 mb-3 rounded-lg bg-ink-50 px-3 py-2 text-[12px] italic text-ink-600">
                    {ticket.notes}
                  </p>
                )}

                <footer className="flex items-center gap-2 border-t border-ink-100 px-4 py-3">
                  <Badge tone={statusTone(ticket.status)}>{humanize(ticket.status)}</Badge>
                  <Button
                    size="sm"
                    className="ml-auto"
                    variant={ticket.status === 'READY' ? 'primary' : 'outline'}
                    onClick={() => void advance(ticket)}
                  >
                    {ticket.status === 'READY' ? 'Bump' : ticket.status === 'IN_PROGRESS' ? 'Mark ready' : 'Start'}
                  </Button>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
