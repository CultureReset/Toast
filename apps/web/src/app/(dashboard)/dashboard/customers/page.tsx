'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import { ApiError, api, fetcher, getPaginated } from '@/lib/api';
import type { Customer, PageMeta } from '@/lib/types';
import {
  Alert,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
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
import { Pagination, SearchInput, StatTile } from '@/components/dashboard/widgets';
import { formatCurrency, formatDate, formatNumber, humanize } from '@/lib/utils';

interface GuestStats {
  total: number;
  optedIn: number;
  repeatGuests: number;
  repeatRate: number;
  lifetimeValueCents: number;
  averageSpendCents: number;
}

export default function CustomersPage() {
  const { data: stats } = useSWR<GuestStats>('/customers/stats', fetcher);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [sort, setSort] = useState('recent');
  const [marketingOnly, setMarketingOnly] = useState(false);

  const [rows, setRows] = useState<Customer[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detailId, setDetailId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [version, setVersion] = useState(0);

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
    getPaginated<Customer>('/customers', {
      page,
      perPage: 25,
      search: debounced,
      sort,
      ...(marketingOnly ? { marketingOnly: true } : {}),
    })
      .then((result) => {
        if (cancelled) return;
        setRows(result.data);
        setMeta(result.meta);
        setError('');
      })
      .catch((caught) => {
        if (!cancelled) setError(caught instanceof ApiError ? caught.message : 'Could not load guests');
      })
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [page, debounced, sort, marketingOnly, version]);

  return (
    <>
      <PageHeader
        title="Guests"
        description="Everyone who has ordered from you, with their history and loyalty balance."
        actions={
          <Button icon={<Icon.Plus size={16} />} onClick={() => setAdding(true)}>
            Add guest
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Total guests" value={formatNumber(stats?.total)} icon={<Icon.Users size={18} />} />
        <StatTile
          label="Repeat rate"
          value={`${stats?.repeatRate ?? 0}%`}
          hint={`${formatNumber(stats?.repeatGuests)} returning`}
          icon={<Icon.Refresh size={18} />}
        />
        <StatTile
          label="Lifetime value"
          value={formatCurrency(stats?.lifetimeValueCents)}
          hint={`${formatCurrency(stats?.averageSpendCents)} average`}
          icon={<Icon.Card size={18} />}
        />
        <StatTile
          label="Marketing opt-ins"
          value={formatNumber(stats?.optedIn)}
          hint={stats?.total ? `${Math.round(((stats.optedIn ?? 0) / stats.total) * 100)}% of guests` : undefined}
          icon={<Icon.Megaphone size={18} />}
        />
      </div>

      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-3 border-b border-ink-200 p-3">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Name, email or phone"
            className="min-w-[220px] flex-1"
          />
          <Select value={sort} onChange={(e) => setSort(e.target.value)} className="w-auto">
            <option value="recent">Most recent visit</option>
            <option value="spend">Highest spend</option>
            <option value="visits">Most visits</option>
            <option value="name">Name</option>
          </Select>
          <Checkbox
            label="Opted in only"
            checked={marketingOnly}
            onChange={(e) => { setMarketingOnly(e.target.checked); setPage(1); }}
          />
        </div>

        {error && <div className="p-4"><Alert>{error}</Alert></div>}

        {loading ? (
          <LoadingRows rows={6} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="No guests yet"
            description="Guests are created automatically from online orders, or you can add one by hand."
            icon={<Icon.User size={34} />}
          />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th>Guest</Th>
                  <Th>Contact</Th>
                  <Th className="text-right">Visits</Th>
                  <Th className="text-right">Lifetime spend</Th>
                  <Th className="text-right">Points</Th>
                  <Th>Last visit</Th>
                  <Th>Marketing</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map((customer) => (
                  <tr
                    key={customer.id}
                    onClick={() => setDetailId(customer.id)}
                    className="cursor-pointer transition-colors hover:bg-ink-50"
                  >
                    <Td primary label="Guest">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={`${customer.firstName} ${customer.lastName}`} size={32} />
                        <span className="text-[13px] font-bold text-ink-950">
                          {customer.firstName} {customer.lastName}
                        </span>
                      </div>
                    </Td>
                    <Td label="Contact">
                      <span className="block truncate text-[13px]">{customer.email ?? '—'}</span>
                      <span className="block text-[12px] text-ink-500">{customer.phone ?? ''}</span>
                    </Td>
                    <Td label="Visits" className="text-right text-[13px] font-semibold">{customer.visitCount}</Td>
                    <Td label="Lifetime spend" className="text-right text-[13px] font-bold text-ink-950">
                      {formatCurrency(customer.totalSpentCents)}
                    </Td>
                    <Td label="Points" className="text-right text-[13px]">{formatNumber(customer.loyaltyPoints)}</Td>
                    <Td label="Last visit" className="whitespace-nowrap text-[12px] text-ink-500">
                      {customer.lastVisitAt ? formatDate(customer.lastVisitAt) : 'Never'}
                    </Td>
                    <Td label="Marketing">
                      <Badge tone={customer.marketingOptIn ? 'success' : 'neutral'}>
                        {customer.marketingOptIn ? 'Opted in' : 'No'}
                      </Badge>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
            {meta && <Pagination page={meta.page} totalPages={meta.totalPages} total={meta.total} onChange={setPage} />}
          </>
        )}
      </Card>

      {detailId && (
        <CustomerDetail
          id={detailId}
          onClose={() => setDetailId(null)}
          onChanged={() => setVersion((v) => v + 1)}
        />
      )}

      {adding && (
        <CustomerForm
          onClose={() => setAdding(false)}
          onSaved={() => { setAdding(false); setVersion((v) => v + 1); }}
        />
      )}
    </>
  );
}

function CustomerDetail({
  id,
  onClose,
  onChanged,
}: {
  id: string;
  onClose: () => void;
  onChanged: () => void;
}) {
  const { data: customer, mutate } = useSWR<Customer>(`/customers/${id}`, fetcher);
  const [editing, setEditing] = useState(false);

  if (editing && customer) {
    return (
      <CustomerForm
        customer={customer}
        onClose={() => setEditing(false)}
        onSaved={() => { setEditing(false); void mutate(); onChanged(); }}
      />
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={customer ? `${customer.firstName} ${customer.lastName}` : 'Guest'}
      description={customer ? [customer.email, customer.phone].filter(Boolean).join(' · ') : undefined}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Close</Button>
          {customer && <Button variant="outline" onClick={() => setEditing(true)}>Edit</Button>}
        </>
      }
    >
      {!customer ? (
        <LoadingRows rows={4} />
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Visits', formatNumber(customer.visitCount)],
              ['Lifetime spend', formatCurrency(customer.totalSpentCents)],
              ['Loyalty points', formatNumber(customer.loyaltyPoints)],
              ['Last visit', customer.lastVisitAt ? formatDate(customer.lastVisitAt) : 'Never'],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg bg-ink-50 px-3 py-2">
                <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{label}</p>
                <p className="mt-0.5 text-[13px] font-bold text-ink-950">{value}</p>
              </div>
            ))}
          </div>

          {customer.notes && (
            <p className="mt-4 rounded-lg border border-ink-200 p-3 text-[13px] italic text-ink-600">
              {customer.notes}
            </p>
          )}

          <h3 className="mb-2 mt-5 text-[13px] font-bold text-ink-900">Recent orders</h3>
          {!customer.orders || customer.orders.length === 0 ? (
            <p className="rounded-lg border border-dashed border-ink-300 px-4 py-6 text-center text-[13px] text-ink-500">
              No orders on file yet.
            </p>
          ) : (
            <ul className="divide-y divide-ink-100 rounded-lg border border-ink-200">
              {customer.orders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/dashboard/orders?order=${order.id}`}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-ink-50"
                  >
                    <div>
                      <p className="text-[13px] font-bold text-ink-950">#{order.orderNumber}</p>
                      <p className="text-[12px] text-ink-500">
                        {humanize(order.type)} · {formatDate(order.createdAt, 'datetime')}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[13px] font-bold text-ink-950">{formatCurrency(order.totalCents)}</p>
                      <Badge tone={statusTone(order.status)}>{humanize(order.status)}</Badge>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Modal>
  );
}

function CustomerForm({
  customer,
  onClose,
  onSaved,
}: {
  customer?: Customer;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    firstName: customer?.firstName ?? '',
    lastName: customer?.lastName ?? '',
    email: customer?.email ?? '',
    phone: customer?.phone ?? '',
    notes: customer?.notes ?? '',
    marketingOptIn: customer?.marketingOptIn ?? false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    setBusy(true);
    setError('');
    setFieldErrors({});
    const body = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      notes: form.notes.trim() || null,
      marketingOptIn: form.marketingOptIn,
    };
    try {
      if (customer) await api.patch(`/customers/${customer.id}`, body);
      else await api.post('/customers', body);
      notify(customer ? 'Guest updated' : 'Guest added');
      onSaved();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
        setFieldErrors(caught.fieldErrors);
      } else {
        setError('Could not save the guest');
      }
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={customer ? 'Edit guest' : 'Add a guest'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} disabled={!form.firstName.trim() || !form.lastName.trim()} onClick={submit}>
            Save
          </Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="First name" required error={fieldErrors.firstName}>
            <Input value={form.firstName} onChange={(e) => set('firstName', e.target.value)} autoFocus />
          </Field>
          <Field label="Last name" required error={fieldErrors.lastName}>
            <Input value={form.lastName} onChange={(e) => set('lastName', e.target.value)} />
          </Field>
        </div>
        <Field label="Email" error={fieldErrors.email}>
          <Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
        </Field>
        <Field label="Phone">
          <Input type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
        </Field>
        <Field label="Notes" hint="Allergies, preferences, anything the team should know.">
          <Textarea rows={3} value={form.notes} onChange={(e) => set('notes', e.target.value)} />
        </Field>
        <Checkbox
          label="Opted in to marketing"
          description="Include this guest in email and SMS campaigns."
          checked={form.marketingOptIn}
          onChange={(e) => set('marketingOptIn', e.target.checked)}
        />
      </div>
    </Modal>
  );
}
