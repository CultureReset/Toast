'use client';

import { useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';
import { ApiError, api, fetcher, getPaginated } from '@/lib/api';
import { useCan } from '@/lib/session';
import type { PageMeta, Payment } from '@/lib/types';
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
  Textarea,
  Th,
  notify,
  statusTone,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/dashboard/Shell';
import { Pagination, StatTile, rangeToQuery, RangePicker, type RangeValue } from '@/components/dashboard/widgets';
import { centsFromInput, dollarsFromCents, formatCurrency, formatDate, formatNumber, humanize } from '@/lib/utils';

const METHODS = ['ALL', 'CARD', 'CASH', 'GIFT_CARD', 'HOUSE_ACCOUNT', 'EXTERNAL', 'OTHER'];

export default function PaymentsPage() {
  const canRefund = useCan('MANAGER');
  const [range, setRange] = useState<RangeValue>('30d');
  const [method, setMethod] = useState('ALL');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Payment[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [refunding, setRefunding] = useState<Payment | null>(null);
  const [version, setVersion] = useState(0);

  const { from, to } = useMemo(() => rangeToQuery(range), [range]);
  const { data: summary } = useSWR<{ method: string; count: number; amountCents: number; tipCents: number; refundedCents: number }[]>(
    `/reports/payments?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
    fetcher,
  );

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getPaginated<Payment>('/payments', {
      page,
      perPage: 25,
      method,
      from,
      to,
    })
      .then((result) => {
        if (cancelled) return;
        setRows(result.data);
        setMeta(result.meta);
        setError('');
      })
      .catch((caught) => {
        if (!cancelled) setError(caught instanceof ApiError ? caught.message : 'Could not load payments');
      })
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [page, method, from, to, version]);

  const totals = (summary ?? []).reduce(
    (acc, row) => ({
      amount: acc.amount + row.amountCents,
      tips: acc.tips + row.tipCents,
      refunds: acc.refunds + row.refundedCents,
      count: acc.count + row.count,
    }),
    { amount: 0, tips: 0, refunds: 0, count: 0 },
  );

  return (
    <>
      <PageHeader
        title="Payments"
        description="Every tender taken, with tips and refunds."
        actions={<RangePicker value={range} onChange={(v) => { setRange(v); setPage(1); }} />}
      />

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Collected" value={formatCurrency(totals.amount)} icon={<Icon.Card size={18} />} />
        <StatTile label="Tips" value={formatCurrency(totals.tips)} icon={<Icon.Sparkle size={18} />} />
        <StatTile label="Refunded" value={formatCurrency(totals.refunds)} icon={<Icon.Refresh size={18} />} />
        <StatTile label="Transactions" value={formatNumber(totals.count)} icon={<Icon.Receipt size={18} />} />
      </div>

      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-2 border-b border-ink-200 p-3">
          <Select value={method} onChange={(e) => { setMethod(e.target.value); setPage(1); }} className="w-auto">
            {METHODS.map((m) => (
              <option key={m} value={m}>{m === 'ALL' ? 'All tenders' : humanize(m)}</option>
            ))}
          </Select>
          <p className="ml-auto text-[12px] text-ink-500">
            {formatDate(from)} – {formatDate(to)}
          </p>
        </div>

        {error && <div className="p-4"><Alert>{error}</Alert></div>}

        {loading ? (
          <LoadingRows rows={8} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="No payments in this range"
            description="Try widening the date range."
            icon={<Icon.Card size={34} />}
          />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th>Reference</Th>
                  <Th>Order</Th>
                  <Th>Tender</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Amount</Th>
                  <Th className="text-right">Tip</Th>
                  <Th>Processed</Th>
                  {canRefund && <Th />}
                </tr>
              </thead>
              <tbody>
                {rows.map((payment) => (
                  <tr key={payment.id} className="transition-colors hover:bg-ink-50">
                    <Td primary label="Reference" className="font-mono text-[12px] text-ink-600">{payment.reference}</Td>
                    <Td label="Order">
                      {payment.order ? (
                        <>
                          <span className="block text-[13px] font-bold text-ink-950">
                            #{payment.order.orderNumber}
                          </span>
                          <span className="block text-[12px] text-ink-500">
                            {humanize(payment.order.channel)}
                          </span>
                        </>
                      ) : (
                        '—'
                      )}
                    </Td>
                    <Td label="Tender">
                      <span className="block text-[13px]">{humanize(payment.method)}</span>
                      {payment.cardLast4 && (
                        <span className="block text-[12px] text-ink-500">
                          {payment.cardBrand} ••{payment.cardLast4}
                        </span>
                      )}
                    </Td>
                    <Td label="Status"><Badge tone={statusTone(payment.status)}>{humanize(payment.status)}</Badge></Td>
                    <Td label="Amount" className="text-right font-bold text-ink-950">
                      {formatCurrency(payment.amountCents)}
                      {payment.refundedCents > 0 && (
                        <span className="block text-[12px] font-medium text-danger-600">
                          −{formatCurrency(payment.refundedCents)}
                        </span>
                      )}
                    </Td>
                    <Td label="Tip" className="text-right text-[13px]">{formatCurrency(payment.tipCents)}</Td>
                    <Td label="Processed" className="whitespace-nowrap text-[12px] text-ink-500">
                      {formatDate(payment.processedAt, 'datetime')}
                    </Td>
                    {canRefund && (
                      <Td className="text-right">
                        {payment.amountCents + payment.tipCents - payment.refundedCents > 0 && (
                          <Button size="sm" variant="ghost" onClick={() => setRefunding(payment)}>
                            Refund
                          </Button>
                        )}
                      </Td>
                    )}
                  </tr>
                ))}
              </tbody>
            </Table>
            {meta && <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onChange={setPage} />}
          </>
        )}
      </Card>

      {refunding && (
        <RefundModal
          payment={refunding}
          onClose={() => setRefunding(null)}
          onDone={() => { setRefunding(null); setVersion((v) => v + 1); }}
        />
      )}
    </>
  );
}

function RefundModal({
  payment,
  onClose,
  onDone,
}: {
  payment: Payment;
  onClose: () => void;
  onDone: () => void;
}) {
  const refundable = payment.amountCents + payment.tipCents - payment.refundedCents;
  const [amount, setAmount] = useState(dollarsFromCents(refundable));
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const amountCents = centsFromInput(amount);

  async function submit() {
    setBusy(true);
    setError('');
    try {
      await api.post(`/payments/${payment.id}/refund`, {
        amountCents,
        reason: reason.trim() || undefined,
      });
      notify(`Refunded ${formatCurrency(amountCents)}`);
      onDone();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Refund failed');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Refund payment"
      description={`${payment.reference} · up to ${formatCurrency(refundable)} refundable`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            variant="danger"
            loading={busy}
            disabled={amountCents <= 0 || amountCents > refundable}
            onClick={submit}
          >
            Refund {formatCurrency(amountCents)}
          </Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}
      <div className="space-y-4">
        <Field label="Amount">
          <Input prefix="$" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} autoFocus />
        </Field>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => setAmount(dollarsFromCents(refundable))}>
            Full amount
          </Button>
          <Button size="sm" variant="outline" onClick={() => setAmount(dollarsFromCents(Math.round(refundable / 2)))}>
            Half
          </Button>
        </div>
        <Field label="Reason" hint="Recorded on the payment for the audit trail.">
          <Textarea rows={2} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Guest complaint — comped entrée" />
        </Field>
        {amountCents > refundable && (
          <Alert tone="warning">At most {formatCurrency(refundable)} can be refunded on this payment.</Alert>
        )}
      </div>
    </Modal>
  );
}
