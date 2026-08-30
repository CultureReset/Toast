'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import useSWR from 'swr';
import { ApiError, api, fetcher } from '@/lib/api';
import { useCan, useSession } from '@/lib/session';
import type { BusinessHour, Discount, Restaurant, SettingsBundle } from '@/lib/types';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  LoadingRows,
  Modal,
  Select,
  Table,
  Tabs,
  Td,
  Textarea,
  Th,
  Toggle,
  notify,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/dashboard/Shell';
import { centsFromInput, dollarsFromCents, formatCurrency, humanize } from '@/lib/utils';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
type Tab = 'location' | 'hours' | 'taxes' | 'discounts' | 'ordering' | 'profile';

function SettingsView() {
  const initialTab = (useSearchParams().get('tab') as Tab | null) ?? 'location';
  const canManage = useCan('MANAGER');
  const [tab, setTab] = useState<Tab>(initialTab);

  const { data: restaurant, mutate: mutateRestaurant } = useSWR<Restaurant>('/restaurants/current', fetcher);
  const { data: settings, mutate: mutateSettings } = useSWR<SettingsBundle>('/settings', fetcher);

  return (
    <>
      <PageHeader title="Settings" description="Location details, hours, tax, discounts and your profile." />

      <Tabs
        className="mb-4"
        active={tab}
        onChange={setTab}
        tabs={[
          { value: 'location', label: 'Location' },
          { value: 'hours', label: 'Hours' },
          { value: 'taxes', label: 'Tax & charges' },
          { value: 'discounts', label: 'Discounts' },
          { value: 'ordering', label: 'Online ordering' },
          { value: 'profile', label: 'Your profile' },
        ]}
      />

      {tab === 'location' && (
        <LocationTab restaurant={restaurant} canManage={canManage} onSaved={() => void mutateRestaurant()} />
      )}
      {tab === 'hours' && (
        <HoursTab hours={settings?.hours} canManage={canManage} onSaved={() => void mutateSettings()} />
      )}
      {tab === 'taxes' && (
        <TaxesTab settings={settings} canManage={canManage} onChanged={() => void mutateSettings()} />
      )}
      {tab === 'discounts' && (
        <DiscountsTab settings={settings} canManage={canManage} onChanged={() => void mutateSettings()} />
      )}
      {tab === 'ordering' && (
        <OrderingTab restaurant={restaurant} canManage={canManage} onSaved={() => void mutateRestaurant()} />
      )}
      {tab === 'profile' && <ProfileTab />}
    </>
  );
}

/* ------------------------------------------------------------------ */

function LocationTab({
  restaurant,
  canManage,
  onSaved,
}: {
  restaurant?: Restaurant;
  canManage: boolean;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!restaurant) return;
    setForm({
      name: restaurant.name ?? '',
      description: restaurant.description ?? '',
      email: restaurant.email ?? '',
      phone: restaurant.phone ?? '',
      addressLine1: restaurant.addressLine1 ?? '',
      city: restaurant.city ?? '',
      state: restaurant.state ?? '',
      postalCode: restaurant.postalCode ?? '',
      timezone: restaurant.timezone ?? 'America/New_York',
    });
  }, [restaurant]);

  if (!restaurant) return <Card padded={false}><LoadingRows rows={6} /></Card>;

  async function save() {
    setBusy(true);
    setError('');
    try {
      await api.patch('/restaurants/current', {
        name: form.name.trim(),
        description: form.description.trim() || null,
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
        addressLine1: form.addressLine1.trim() || null,
        city: form.city.trim() || null,
        state: form.state.trim() || null,
        postalCode: form.postalCode.trim() || null,
        timezone: form.timezone,
      });
      notify('Location details saved');
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not save');
    } finally {
      setBusy(false);
    }
  }

  const set = (key: string) => (e: { target: { value: string } }) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <Card>
      <CardHeader title="Location details" subtitle="Shown on receipts and your public ordering page." />
      {error && <Alert className="mt-4">{error}</Alert>}

      <div className="mt-5 space-y-4">
        <Field label="Restaurant name" required>
          <Input value={form.name ?? ''} onChange={set('name')} disabled={!canManage} />
        </Field>
        <Field label="Description" hint="A sentence guests see on your ordering page.">
          <Textarea rows={2} value={form.description ?? ''} onChange={set('description')} disabled={!canManage} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email">
            <Input type="email" value={form.email ?? ''} onChange={set('email')} disabled={!canManage} />
          </Field>
          <Field label="Phone">
            <Input type="tel" value={form.phone ?? ''} onChange={set('phone')} disabled={!canManage} />
          </Field>
        </div>

        <Field label="Street address">
          <Input value={form.addressLine1 ?? ''} onChange={set('addressLine1')} disabled={!canManage} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="City">
            <Input value={form.city ?? ''} onChange={set('city')} disabled={!canManage} />
          </Field>
          <Field label="State">
            <Input value={form.state ?? ''} onChange={set('state')} disabled={!canManage} maxLength={2} />
          </Field>
          <Field label="ZIP">
            <Input value={form.postalCode ?? ''} onChange={set('postalCode')} disabled={!canManage} />
          </Field>
        </div>

        <Field label="Timezone">
          <Select value={form.timezone ?? ''} onChange={set('timezone')} disabled={!canManage}>
            {[
              'America/New_York',
              'America/Chicago',
              'America/Denver',
              'America/Los_Angeles',
              'America/Phoenix',
              'America/Anchorage',
              'Pacific/Honolulu',
            ].map((tz) => (
              <option key={tz} value={tz}>{tz.replace('America/', '').replace('_', ' ')}</option>
            ))}
          </Select>
        </Field>

        <div className="rounded-lg border border-ink-200 bg-ink-50 p-3.5">
          <p className="text-[12px] font-bold uppercase tracking-wide text-ink-500">Public ordering page</p>
          <p className="mt-1 font-mono text-[13px] text-ink-800">/order/{restaurant.slug}</p>
        </div>

        {canManage && (
          <div className="flex justify-end pt-1">
            <Button loading={busy} onClick={save}>Save changes</Button>
          </div>
        )}
      </div>
    </Card>
  );
}

function HoursTab({
  hours,
  canManage,
  onSaved,
}: {
  hours?: BusinessHour[];
  canManage: boolean;
  onSaved: () => void;
}) {
  const [rows, setRows] = useState<{ dayOfWeek: number; opensAt: string; closesAt: string; isClosed: boolean }[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setRows(
      DAYS.map((_, day) => {
        const existing = hours?.find((h) => h.dayOfWeek === day);
        return {
          dayOfWeek: day,
          opensAt: existing?.opensAt ?? '11:00',
          closesAt: existing?.closesAt ?? '22:00',
          isClosed: existing?.isClosed ?? false,
        };
      }),
    );
  }, [hours]);

  async function save() {
    setBusy(true);
    setError('');
    try {
      await api.put('/restaurants/current/hours', { hours: rows });
      notify('Hours saved');
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not save the hours');
    } finally {
      setBusy(false);
    }
  }

  function update(day: number, patch: Partial<(typeof rows)[number]>) {
    setRows((prev) => prev.map((row) => (row.dayOfWeek === day ? { ...row, ...patch } : row)));
  }

  return (
    <Card>
      <CardHeader title="Business hours" subtitle="Used for online ordering availability and reporting." />
      {error && <Alert className="mt-4">{error}</Alert>}

      <div className="mt-5 divide-y divide-ink-100">
        {rows.map((row) => (
          <div key={row.dayOfWeek} className="flex flex-wrap items-center gap-3 py-3">
            <span className="w-24 shrink-0 text-[13px] font-bold text-ink-900">{DAYS[row.dayOfWeek]}</span>

            {row.isClosed ? (
              <span className="flex-1 text-[13px] text-ink-500">Closed</span>
            ) : (
              <div className="flex flex-1 items-center gap-2">
                <Input
                  type="time"
                  value={row.opensAt}
                  onChange={(e) => update(row.dayOfWeek, { opensAt: e.target.value })}
                  disabled={!canManage}
                  className="w-32"
                />
                <span className="text-[13px] text-ink-400">to</span>
                <Input
                  type="time"
                  value={row.closesAt}
                  onChange={(e) => update(row.dayOfWeek, { closesAt: e.target.value })}
                  disabled={!canManage}
                  className="w-32"
                />
              </div>
            )}

            <button
              onClick={() => canManage && update(row.dayOfWeek, { isClosed: !row.isClosed })}
              disabled={!canManage}
              className="rounded-lg px-3 py-1.5 text-[12px] font-bold text-ink-600 transition-colors hover:bg-ink-100 disabled:opacity-50"
            >
              {row.isClosed ? 'Mark open' : 'Mark closed'}
            </button>
          </div>
        ))}
      </div>

      {canManage && (
        <div className="mt-5 flex justify-end">
          <Button loading={busy} onClick={save}>Save hours</Button>
        </div>
      )}
    </Card>
  );
}

function TaxesTab({
  settings,
  canManage,
  onChanged,
}: {
  settings?: SettingsBundle;
  canManage: boolean;
  onChanged: () => void;
}) {
  const [taxModal, setTaxModal] = useState(false);
  const [name, setName] = useState('');
  const [rate, setRate] = useState('8.25');
  const [busy, setBusy] = useState(false);

  async function addTax() {
    setBusy(true);
    try {
      await api.post('/settings/tax-rates', { name: name.trim(), ratePercent: Number(rate) || 0 });
      notify('Tax rate added');
      setTaxModal(false);
      setName('');
      onChanged();
    } catch (caught) {
      notify(caught instanceof ApiError ? caught.message : 'Could not add the tax rate', 'danger');
    } finally {
      setBusy(false);
    }
  }

  async function removeTax(id: string) {
    try {
      await api.delete(`/settings/tax-rates/${id}`);
      notify('Tax rate removed');
      onChanged();
    } catch (caught) {
      notify(caught instanceof ApiError ? caught.message : 'Could not remove the tax rate', 'danger');
    }
  }

  return (
    <div className="space-y-4">
      <Card padded={false}>
        <div className="flex items-center justify-between gap-3 border-b border-ink-200 px-5 py-4">
          <CardHeader title="Tax rates" subtitle="Applied per item, falling back to the default." />
          {canManage && (
            <Button size="sm" icon={<Icon.Plus size={15} />} onClick={() => setTaxModal(true)}>
              Add rate
            </Button>
          )}
        </div>
        {!settings ? (
          <LoadingRows rows={3} />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th className="text-right">Rate</Th>
                <Th>Default</Th>
                {canManage && <Th />}
              </tr>
            </thead>
            <tbody>
              {settings.taxRates.map((tax) => (
                <tr key={tax.id}>
                  <Td primary label="Name" className="font-semibold text-ink-950">{tax.name}</Td>
                  <Td label="Rate" className="text-right">{tax.ratePercent}%</Td>
                  <Td label="Default">{tax.isDefault && <Badge tone="flame">Default</Badge>}</Td>
                  {canManage && (
                    <Td className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => void removeTax(tax.id)}
                        icon={<Icon.Trash size={15} />}
                        aria-label={`Remove ${tax.name}`}
                      />
                    </Td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <Card padded={false}>
        <div className="border-b border-ink-200 px-5 py-4">
          <CardHeader title="Service charges" subtitle="Auto-gratuity and flat fees added before tax." />
        </div>
        {!settings ? (
          <LoadingRows rows={2} />
        ) : settings.serviceCharges.length === 0 ? (
          <p className="px-5 py-6 text-center text-[13px] text-ink-500">No service charges configured.</p>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th className="text-right">Amount</Th>
                <Th>Type</Th>
                <Th>Status</Th>
              </tr>
            </thead>
            <tbody>
              {settings.serviceCharges.map((charge) => (
                <tr key={charge.id}>
                  <Td primary label="Name" className="font-semibold text-ink-950">{charge.name}</Td>
                  <Td label="Amount" className="text-right">
                    {charge.percent != null ? `${charge.percent}%` : formatCurrency(charge.amountCents ?? 0)}
                  </Td>
                  <Td label="Type">{charge.isGratuity ? <Badge tone="info">Gratuity</Badge> : <Badge>Fee</Badge>}</Td>
                  <Td label="Status">
                    <Badge tone={charge.isActive ? 'success' : 'neutral'}>
                      {charge.isActive ? 'Active' : 'Off'}
                    </Badge>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <Card padded={false}>
        <div className="border-b border-ink-200 px-5 py-4">
          <CardHeader title="Dining options" subtitle="How an order gets to the guest." />
        </div>
        {!settings ? (
          <LoadingRows rows={2} />
        ) : (
          <ul className="divide-y divide-ink-100">
            {settings.diningOptions.map((option) => (
              <li key={option.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div>
                  <p className="text-[13px] font-bold text-ink-950">{option.name}</p>
                  <p className="text-[12px] text-ink-500">{humanize(option.orderType)}</p>
                </div>
                <div className="flex gap-1.5">
                  {option.isDefault && <Badge tone="flame">Default</Badge>}
                  <Badge tone={option.isActive ? 'success' : 'neutral'}>
                    {option.isActive ? 'Active' : 'Off'}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {taxModal && (
        <Modal
          open
          onClose={() => setTaxModal(false)}
          title="Add a tax rate"
          footer={
            <>
              <Button variant="ghost" onClick={() => setTaxModal(false)}>Cancel</Button>
              <Button loading={busy} disabled={!name.trim()} onClick={addTax}>Add rate</Button>
            </>
          }
        >
          <div className="space-y-4">
            <Field label="Name" required>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Sales Tax" autoFocus />
            </Field>
            <Field label="Rate">
              <Input type="number" step="0.001" min={0} max={100} value={rate} onChange={(e) => setRate(e.target.value)} />
            </Field>
          </div>
        </Modal>
      )}
    </div>
  );
}

function DiscountsTab({
  settings,
  canManage,
  onChanged,
}: {
  settings?: SettingsBundle;
  canManage: boolean;
  onChanged: () => void;
}) {
  const [editing, setEditing] = useState<Discount | null>(null);
  const [adding, setAdding] = useState(false);

  return (
    <>
      <Card padded={false}>
        <div className="flex items-center justify-between gap-3 border-b border-ink-200 px-5 py-4">
          <CardHeader title="Discounts" subtitle="Applied at the terminal or through a promo code." />
          {canManage && (
            <Button size="sm" icon={<Icon.Plus size={15} />} onClick={() => setAdding(true)}>
              Add discount
            </Button>
          )}
        </div>

        {!settings ? (
          <LoadingRows rows={3} />
        ) : settings.discounts.length === 0 ? (
          <p className="px-5 py-8 text-center text-[13px] text-ink-500">No discounts configured yet.</p>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Name</Th>
                <Th>Code</Th>
                <Th className="text-right">Amount</Th>
                <Th>Scope</Th>
                <Th>Status</Th>
                {canManage && <Th />}
              </tr>
            </thead>
            <tbody>
              {settings.discounts.map((discount) => (
                <tr key={discount.id} className="transition-colors hover:bg-ink-50">
                  <Td primary label="Name">
                    <span className="block font-semibold text-ink-950">{discount.name}</span>
                    {discount.requiresManager && (
                      <span className="block text-[12px] text-ink-500">Manager approval required</span>
                    )}
                  </Td>
                  <Td label="Code" className="font-mono text-[12px]">{discount.code ?? '—'}</Td>
                  <Td label="Amount" className="text-right font-semibold">
                    {discount.type === 'PERCENT' ? `${discount.amount}%` : formatCurrency(discount.amount)}
                  </Td>
                  <Td label="Scope" className="text-[13px]">{humanize(discount.scope)}</Td>
                  <Td label="Status">
                    <Badge tone={discount.isActive ? 'success' : 'neutral'}>
                      {discount.isActive ? 'Active' : 'Off'}
                    </Badge>
                  </Td>
                  {canManage && (
                    <Td className="text-right">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setEditing(discount)}
                        icon={<Icon.Edit size={15} />}
                        aria-label={`Edit ${discount.name}`}
                      />
                    </Td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      {(adding || editing) && (
        <DiscountModal
          discount={editing ?? undefined}
          onClose={() => { setAdding(false); setEditing(null); }}
          onSaved={() => { setAdding(false); setEditing(null); onChanged(); }}
        />
      )}
    </>
  );
}

function DiscountModal({
  discount,
  onClose,
  onSaved,
}: {
  discount?: Discount;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: discount?.name ?? '',
    code: discount?.code ?? '',
    type: discount?.type ?? 'PERCENT',
    scope: discount?.scope ?? 'CHECK',
    amount:
      discount?.type === 'FIXED_AMOUNT' ? dollarsFromCents(discount.amount) : String(discount?.amount ?? 10),
    isActive: discount?.isActive ?? true,
    requiresManager: discount?.requiresManager ?? false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    setBusy(true);
    setError('');
    const body = {
      name: form.name.trim(),
      code: form.code.trim() || null,
      type: form.type,
      scope: form.scope,
      amount: form.type === 'PERCENT' ? Number(form.amount) || 0 : centsFromInput(form.amount),
      isActive: form.isActive,
      requiresManager: form.requiresManager,
    };
    try {
      if (discount) await api.patch(`/settings/discounts/${discount.id}`, body);
      else await api.post('/settings/discounts', body);
      notify(discount ? 'Discount updated' : `“${body.name}” created`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not save the discount');
      setBusy(false);
    }
  }

  async function remove() {
    if (!discount) return;
    setBusy(true);
    try {
      await api.delete(`/settings/discounts/${discount.id}`);
      notify('Discount deleted');
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not delete the discount');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={discount ? `Edit ${discount.name}` : 'New discount'}
      footer={
        <>
          {discount && (
            <Button variant="danger" onClick={remove} loading={busy} className="mr-auto">Delete</Button>
          )}
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} disabled={!form.name.trim()} onClick={submit}>Save</Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}
      <div className="space-y-4">
        <Field label="Name" required>
          <Input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Employee meal"
            autoFocus
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <Select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as Discount['type'] })}
            >
              <option value="PERCENT">Percentage</option>
              <option value="FIXED_AMOUNT">Fixed amount</option>
            </Select>
          </Field>
          <Field label={form.type === 'PERCENT' ? 'Percent off' : 'Amount off'}>
            <Input
              prefix={form.type === 'FIXED_AMOUNT' ? '$' : undefined}
              inputMode="decimal"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Applies to">
            <Select
              value={form.scope}
              onChange={(e) => setForm({ ...form, scope: e.target.value as Discount['scope'] })}
            >
              <option value="CHECK">Whole check</option>
              <option value="ITEM">Single item</option>
            </Select>
          </Field>
          <Field label="Promo code" hint="Optional.">
            <Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} />
          </Field>
        </div>

        <div className="rounded-lg border border-ink-200 px-3.5">
          <Toggle
            label="Active"
            description="Inactive discounts stay configured but cannot be applied."
            checked={form.isActive}
            onChange={(v) => setForm({ ...form, isActive: v })}
          />
          <Toggle
            label="Requires manager approval"
            description="Servers will need a manager PIN to apply this."
            checked={form.requiresManager}
            onChange={(v) => setForm({ ...form, requiresManager: v })}
          />
        </div>
      </div>
    </Modal>
  );
}

function OrderingTab({
  restaurant,
  canManage,
  onSaved,
}: {
  restaurant?: Restaurant;
  canManage: boolean;
  onSaved: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fee, setFee] = useState('');
  const [minimum, setMinimum] = useState('');
  const [prep, setPrep] = useState('');

  useEffect(() => {
    if (!restaurant) return;
    setFee(dollarsFromCents(restaurant.deliveryFeeCents ?? 0));
    setMinimum(dollarsFromCents(restaurant.deliveryMinimumCents ?? 0));
    setPrep(String(restaurant.defaultPrepMinutes ?? 20));
  }, [restaurant]);

  if (!restaurant) return <Card padded={false}><LoadingRows rows={5} /></Card>;

  async function patch(body: Record<string, unknown>, message: string) {
    setBusy(true);
    setError('');
    try {
      await api.patch('/restaurants/current', body);
      notify(message);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not save');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Online ordering" subtitle="Controls what guests can do on your ordering page." />
        {error && <Alert className="mt-4">{error}</Alert>}

        <div className="mt-4 divide-y divide-ink-100">
          <Toggle
            label="Accept online orders"
            description="Turn off to pause the ordering page without taking it down."
            checked={restaurant.onlineOrderingEnabled ?? false}
            disabled={!canManage || busy}
            onChange={(v) => void patch({ onlineOrderingEnabled: v }, v ? 'Online ordering on' : 'Online ordering paused')}
          />
          <Toggle
            label="Offer delivery"
            checked={restaurant.deliveryEnabled ?? false}
            disabled={!canManage || busy}
            onChange={(v) => void patch({ deliveryEnabled: v }, 'Delivery updated')}
          />
          <Toggle
            label="Offer curbside pickup"
            checked={restaurant.curbsideEnabled ?? false}
            disabled={!canManage || busy}
            onChange={(v) => void patch({ curbsideEnabled: v }, 'Curbside updated')}
          />
          <Toggle
            label="Prompt for a tip"
            checked={restaurant.tippingEnabled ?? false}
            disabled={!canManage || busy}
            onChange={(v) => void patch({ tippingEnabled: v }, 'Tipping updated')}
          />
        </div>
      </Card>

      <Card>
        <CardHeader title="Delivery and prep" subtitle="What guests see at checkout." />
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Field label="Delivery fee">
            <Input prefix="$" inputMode="decimal" value={fee} onChange={(e) => setFee(e.target.value)} disabled={!canManage} />
          </Field>
          <Field label="Delivery minimum">
            <Input prefix="$" inputMode="decimal" value={minimum} onChange={(e) => setMinimum(e.target.value)} disabled={!canManage} />
          </Field>
          <Field label="Prep time" hint="Minutes.">
            <Input type="number" min={0} max={240} value={prep} onChange={(e) => setPrep(e.target.value)} disabled={!canManage} />
          </Field>
        </div>

        {canManage && (
          <div className="mt-5 flex justify-end">
            <Button
              loading={busy}
              onClick={() =>
                void patch(
                  {
                    deliveryFeeCents: centsFromInput(fee),
                    deliveryMinimumCents: centsFromInput(minimum),
                    defaultPrepMinutes: Number(prep) || 20,
                  },
                  'Delivery settings saved',
                )
              }
            >
              Save
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}

function ProfileTab() {
  const { user, refreshUser } = useSession();
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '', jobTitle: '' });
  const [passwords, setPasswords] = useState({ current: '', next: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  useEffect(() => {
    if (!user) return;
    setForm({
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone ?? '',
      jobTitle: user.jobTitle ?? '',
    });
  }, [user]);

  async function saveProfile() {
    setBusy(true);
    setError('');
    try {
      await api.patch('/auth/me', {
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim() || null,
        jobTitle: form.jobTitle.trim() || null,
      });
      await refreshUser();
      notify('Profile saved');
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not save your profile');
    } finally {
      setBusy(false);
    }
  }

  async function changePassword() {
    setBusy(true);
    setPasswordError('');
    try {
      await api.post('/auth/change-password', {
        currentPassword: passwords.current,
        newPassword: passwords.next,
      });
      notify('Password updated — sign in again on your other devices');
      setPasswords({ current: '', next: '' });
    } catch (caught) {
      setPasswordError(caught instanceof ApiError ? caught.message : 'Could not change your password');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader title="Your profile" subtitle={user?.email} />
        {error && <Alert className="mt-4">{error}</Alert>}

        <div className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name">
              <Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} />
            </Field>
            <Field label="Last name">
              <Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Phone">
              <Input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Field>
            <Field label="Job title">
              <Input value={form.jobTitle} onChange={(e) => setForm({ ...form, jobTitle: e.target.value })} />
            </Field>
          </div>
          <div className="flex justify-end">
            <Button loading={busy} onClick={saveProfile}>Save profile</Button>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Change password"
          subtitle="You will be signed out of every other session."
        />
        {passwordError && <Alert className="mt-4">{passwordError}</Alert>}

        <div className="mt-5 space-y-4">
          <Field label="Current password">
            <Input
              type="password"
              autoComplete="current-password"
              value={passwords.current}
              onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
            />
          </Field>
          <Field label="New password" hint="8+ characters with upper, lower and a number.">
            <Input
              type="password"
              autoComplete="new-password"
              value={passwords.next}
              onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
            />
          </Field>
          <div className="flex justify-end">
            <Button
              variant="outline"
              loading={busy}
              disabled={!passwords.current || passwords.next.length < 8}
              onClick={changePassword}
            >
              Update password
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={<LoadingRows rows={6} />}>
      <SettingsView />
    </Suspense>
  );
}
