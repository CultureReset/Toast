'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { ApiError, api, getPaginated } from '@/lib/api';
import { useCan } from '@/lib/session';
import type { Order, PageMeta } from '@/lib/types';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  LoadingRows,
  Modal,
  Select,
  Table,
  Td,
  Th,
  notify,
  statusTone,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/dashboard/Shell';
import { Pagination, SearchInput } from '@/components/dashboard/widgets';
import { centsFromInput, dollarsFromCents, formatCurrency, formatDate, humanize, timeAgo } from '@/lib/utils';

const STATUSES = ['ALL', 'OPEN', 'SENT', 'IN_PROGRESS', 'READY', 'COMPLETED', 'CANCELED', 'REFUNDED'];
const CHANNELS = ['ALL', 'POS', 'ONLINE', 'KIOSK', 'PHONE', 'THIRD_PARTY', 'CATERING'];
const TYPES = ['ALL', 'DINE_IN', 'TAKEOUT', 'DELIVERY', 'CURBSIDE', 'DRIVE_THRU'];

function OrdersView() {
  const deepLinkId = useSearchParams().get('order');
  const canManage = useCan('MANAGER');

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [status, setStatus] = useState('ALL');
  const [channel, setChannel] = useState('ALL');
  const [type, setType] = useState('ALL');

  const [rows, setRows] = useState<Order[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Order | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  // Debounce the search box so typing does not fire a request per keystroke.
  useEffect(() => {
    const id = setTimeout(() => {
      setDebounced(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(id);
  }, [search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    getPaginated<Order>('/orders', { page, perPage: 25, status, channel, type, search: debounced })
      .then((result) => {
        if (cancelled) return;
        setRows(result.data);
        setMeta(result.meta);
        setError('');
      })
      .catch((caught) => {
        if (!cancelled) setError(caught instanceof ApiError ? caught.message : 'Could not load orders');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, status, channel, type, debounced, refreshKey]);

  // Open the drawer straight from a dashboard deep link.
  useEffect(() => {
    if (!deepLinkId) return;
    api
      .get<Order>(`/orders/${deepLinkId}`)
      .then(setSelected)
      .catch(() => undefined);
  }, [deepLinkId]);

  const reload = () => setRefreshKey((k) => k + 1);

  return (
    <>
      <PageHeader
        title="Orders"
        description="Every check across the POS, online ordering and kiosks."
        actions={
          <Button variant="outline" icon={<Icon.Refresh size={16} />} onClick={reload}>
            Refresh
          </Button>
        }
      />

      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-2 border-b border-ink-200 p-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Order number, guest name or phone"
            className="min-w-[240px] flex-1"
          />
          <Select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className="w-auto">
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s === 'ALL' ? 'All statuses' : humanize(s)}</option>
            ))}
          </Select>
          <Select value={channel} onChange={(e) => { setChannel(e.target.value); setPage(1); }} className="w-auto">
            {CHANNELS.map((c) => (
              <option key={c} value={c}>{c === 'ALL' ? 'All channels' : humanize(c)}</option>
            ))}
          </Select>
          <Select value={type} onChange={(e) => { setType(e.target.value); setPage(1); }} className="w-auto">
            {TYPES.map((t) => (
              <option key={t} value={t}>{t === 'ALL' ? 'All types' : humanize(t)}</option>
            ))}
          </Select>
        </div>

        {error && <div className="p-4"><Alert>{error}</Alert></div>}

        {loading ? (
          <LoadingRows rows={8} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="No orders match those filters"
            description="Try widening the date range or clearing a filter."
            icon={<Icon.Receipt size={34} />}
          />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th>Order</Th>
                  <Th>Guest</Th>
                  <Th>Channel</Th>
                  <Th>Status</Th>
                  <Th>Server</Th>
                  <Th className="text-right">Total</Th>
                  <Th>Opened</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((order) => (
                  <tr
                    key={order.id}
                    onClick={() => setSelected(order)}
                    className="cursor-pointer transition-colors hover:bg-ink-50"
                  >
                    <Td primary label="Order">
                      <span className="font-bold text-ink-950">#{order.orderNumber}</span>
                      {order.table && <span className="ml-1.5 text-[12px] text-ink-500">T{order.table.name}</span>}
                    </Td>
                    <Td label="Guest">
                      <span className="block truncate">
                        {order.customer
                          ? `${order.customer.firstName} ${order.customer.lastName}`
                          : order.guestName || '—'}
                      </span>
                      <span className="block text-[12px] text-ink-500">
                        {order.guestCount} {order.guestCount === 1 ? 'guest' : 'guests'}
                      </span>
                    </Td>
                    <Td label="Channel">
                      <span className="block text-[13px]">{humanize(order.channel)}</span>
                      <span className="block text-[12px] text-ink-500">{humanize(order.type)}</span>
                    </Td>
                    <Td label="Status">
                      <Badge tone={statusTone(order.status)}>{humanize(order.status)}</Badge>
                    </Td>
                    <Td label="Server" className="text-[13px]">
                      {order.server ? `${order.server.firstName} ${order.server.lastName[0]}.` : '—'}
                    </Td>
                    <Td label="Total" className="text-right font-bold text-ink-950">{formatCurrency(order.totalCents)}</Td>
                    <Td label="Opened" className="whitespace-nowrap text-[12px] text-ink-500">{timeAgo(order.openedAt)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>

            {meta && (
              <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onChange={setPage} />
            )}
          </>
        )}
      </Card>

      {selected && (
        <OrderDrawer
          order={selected}
          canManage={canManage}
          onClose={() => setSelected(null)}
          onChanged={(next) => {
            setSelected(next);
            reload();
          }}
        />
      )}
    </>
  );
}

function OrderDrawer({
  order,
  canManage,
  onClose,
  onChanged,
}: {
  order: Order;
  canManage: boolean;
  onClose: () => void;
  onChanged: (order: Order) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [payOpen, setPayOpen] = useState(false);

  const balance = order.totalCents - order.paidCents;
  const isOpen = !['COMPLETED', 'CANCELED', 'REFUNDED'].includes(order.status);

  async function run(action: () => Promise<Order>, message: string) {
    setBusy(true);
    setError('');
    try {
      onChanged(await action());
      notify(message);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'That did not work');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Modal
        open
        onClose={onClose}
        size="lg"
        title={`Order #${order.orderNumber}`}
        description={`${humanize(order.channel)} · ${humanize(order.type)} · ${formatDate(order.openedAt, 'datetime')}`}
        footer={
          <>
            <Button variant="ghost" onClick={onClose}>Close</Button>
            {isOpen && (order.status === 'OPEN' || order.status === 'DRAFT') && (
              <Button
                variant="outline"
                loading={busy}
                onClick={() => run(() => api.post<Order>(`/orders/${order.id}/send`), 'Sent to the kitchen')}
              >
                Send to kitchen
              </Button>
            )}
            {isOpen && canManage && (
              <Button
                variant="danger"
                loading={busy}
                onClick={() => run(() => api.post<Order>(`/orders/${order.id}/cancel`), 'Order canceled')}
              >
                Cancel order
              </Button>
            )}
            {isOpen && balance > 0 && (
              <Button onClick={() => setPayOpen(true)}>Take payment</Button>
            )}
          </>
        }
      >
        {error && <Alert className="mb-4">{error}</Alert>}

        <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: 'Status', value: humanize(order.status) },
            { label: 'Guests', value: String(order.guestCount) },
            { label: 'Table', value: order.table?.name ?? '—' },
            { label: 'Server', value: order.server ? `${order.server.firstName}` : '—' },
          ].map((cell) => (
            <div key={cell.label} className="rounded-lg bg-ink-50 px-3 py-2">
              <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{cell.label}</p>
              <p className="mt-0.5 text-[13px] font-bold text-ink-950">{cell.value}</p>
            </div>
          ))}
        </div>

        {(order.guestName || order.guestPhone) && (
          <div className="mb-4 rounded-lg border border-ink-200 p-3">
            <p className="text-[13px] font-bold text-ink-950">{order.guestName}</p>
            <p className="text-[12px] text-ink-500">
              {[order.guestPhone, order.guestEmail].filter(Boolean).join(' · ')}
            </p>
          </div>
        )}

        <h3 className="mb-2 text-[13px] font-bold text-ink-900">Items</h3>
        <ul className="divide-y divide-ink-100 rounded-lg border border-ink-200">
          {order.items.map((item) => (
            <li key={item.id} className={`px-3.5 py-2.5 ${item.voided ? 'opacity-50' : ''}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-ink-900">
                    <span className="text-ink-500">{item.quantity}×</span> {item.name}
                    {item.voided && <span className="ml-2 text-[11px] font-bold uppercase text-danger-600">Void</span>}
                  </p>
                  {item.modifiers.length > 0 && (
                    <p className="mt-0.5 text-[12px] text-ink-500">
                      {item.modifiers.map((m) => m.name).join(', ')}
                    </p>
                  )}
                  {item.notes && <p className="mt-0.5 text-[12px] italic text-ink-500">“{item.notes}”</p>}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-[13px] font-bold text-ink-950">{formatCurrency(item.totalCents)}</span>
                  {canManage && isOpen && !item.voided && (
                    <button
                      onClick={() =>
                        run(
                          () => api.delete<Order>(`/orders/${order.id}/items/${item.id}`),
                          `Voided ${item.name}`,
                        )
                      }
                      className="rounded p-1 text-ink-400 transition-colors hover:bg-danger-100 hover:text-danger-600"
                      aria-label={`Void ${item.name}`}
                    >
                      <Icon.Trash size={15} />
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-1.5 rounded-lg bg-ink-50 p-3.5 text-[13px]">
          <Row label="Subtotal" value={formatCurrency(order.subtotalCents)} />
          {order.discountCents > 0 && (
            <Row label="Discounts" value={`−${formatCurrency(order.discountCents)}`} tone="sage" />
          )}
          {order.serviceChargeCents > 0 && (
            <Row label="Service charges" value={formatCurrency(order.serviceChargeCents)} />
          )}
          <Row label="Tax" value={formatCurrency(order.taxCents)} />
          {order.tipCents > 0 && <Row label="Tip" value={formatCurrency(order.tipCents)} />}
          <div className="mt-2 flex justify-between border-t border-ink-200 pt-2 text-[15px] font-extrabold text-ink-950">
            <span>Total</span>
            <span>{formatCurrency(order.totalCents)}</span>
          </div>
          {order.paidCents > 0 && <Row label="Paid" value={formatCurrency(order.paidCents)} />}
          {balance > 0 && <Row label="Balance due" value={formatCurrency(balance)} tone="danger" />}
        </dl>

        {order.payments.length > 0 && (
          <>
            <h3 className="mb-2 mt-5 text-[13px] font-bold text-ink-900">Payments</h3>
            <ul className="divide-y divide-ink-100 rounded-lg border border-ink-200">
              {order.payments.map((payment) => (
                <li key={payment.id} className="flex items-center justify-between gap-3 px-3.5 py-2.5">
                  <div>
                    <p className="text-[13px] font-semibold text-ink-900">
                      {humanize(payment.method)}
                      {payment.cardLast4 && (
                        <span className="ml-1.5 text-ink-500">
                          {payment.cardBrand} ••{payment.cardLast4}
                        </span>
                      )}
                    </p>
                    <p className="text-[12px] text-ink-500">
                      {payment.reference} · {formatDate(payment.processedAt, 'datetime')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[13px] font-bold text-ink-950">{formatCurrency(payment.amountCents)}</p>
                    {payment.tipCents > 0 && (
                      <p className="text-[12px] text-ink-500">+{formatCurrency(payment.tipCents)} tip</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Modal>

      {payOpen && (
        <PaymentModal
          order={order}
          balance={balance}
          onClose={() => setPayOpen(false)}
          onPaid={(next) => {
            setPayOpen(false);
            onChanged(next);
          }}
        />
      )}
    </>
  );
}

function Row({ label, value, tone }: { label: string; value: string; tone?: 'sage' | 'danger' }) {
  return (
    <div className="flex justify-between">
      <dt className="text-ink-600">{label}</dt>
      <dd
        className={
          tone === 'sage' ? 'font-semibold text-sage-600' : tone === 'danger' ? 'font-bold text-danger-600' : 'font-semibold text-ink-900'
        }
      >
        {value}
      </dd>
    </div>
  );
}

function PaymentModal({
  order,
  balance,
  onClose,
  onPaid,
}: {
  order: Order;
  balance: number;
  onClose: () => void;
  onPaid: (order: Order) => void;
}) {
  const [method, setMethod] = useState('CARD');
  const [amount, setAmount] = useState(dollarsFromCents(balance));
  const [tip, setTip] = useState('0.00');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const amountCents = centsFromInput(amount);
  const tipCents = centsFromInput(tip);

  async function submit() {
    setBusy(true);
    setError('');
    try {
      const result = await api.post<{ order: Order }>('/payments', {
        orderId: order.id,
        method,
        amountCents,
        tipCents,
      });
      notify(`Payment of ${formatCurrency(amountCents)} recorded`);
      onPaid(result.order);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Payment failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Take payment"
      description={`Balance due ${formatCurrency(balance)}`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} disabled={amountCents <= 0} onClick={submit}>
            Charge {formatCurrency(amountCents + tipCents)}
          </Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}

      <div className="space-y-4">
        <Field label="Tender">
          <Select value={method} onChange={(e) => setMethod(e.target.value)}>
            <option value="CARD">Card</option>
            <option value="CASH">Cash</option>
            <option value="GIFT_CARD">Gift card</option>
            <option value="HOUSE_ACCOUNT">House account</option>
            <option value="OTHER">Other</option>
          </Select>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Amount">
            <Input prefix="$" value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Tip">
            <Input prefix="$" value={tip} onChange={(e) => setTip(e.target.value)} inputMode="decimal" />
          </Field>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[15, 18, 20, 25].map((percent) => (
            <button
              key={percent}
              onClick={() => setTip(dollarsFromCents(Math.round((order.subtotalCents * percent) / 100)))}
              className="rounded-lg border border-ink-200 px-3 py-1.5 text-[12px] font-bold text-ink-700 transition-colors hover:border-flame-300 hover:bg-flame-50"
            >
              {percent}%
            </button>
          ))}
          <button
            onClick={() => setTip('0.00')}
            className="rounded-lg border border-ink-200 px-3 py-1.5 text-[12px] font-bold text-ink-500 transition-colors hover:bg-ink-50"
          >
            No tip
          </button>
        </div>

        {amountCents > balance && (
          <Alert tone="warning">
            That is more than the {formatCurrency(balance)} balance remaining on this check.
          </Alert>
        )}
      </div>
    </Modal>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<LoadingRows rows={8} />}>
      <OrdersView />
    </Suspense>
  );
}
