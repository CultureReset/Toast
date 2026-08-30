'use client';

import { useMemo, useState } from 'react';
import useSWR from 'swr';
import { ApiError, api, fetcher } from '@/lib/api';
import { useCan } from '@/lib/session';
import type { InventoryItem, Vendor } from '@/lib/types';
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
  Tabs,
  Td,
  Th,
  notify,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/dashboard/Shell';
import { SearchInput, StatTile } from '@/components/dashboard/widgets';
import { centsFromInput, dollarsFromCents, formatCurrency, formatNumber } from '@/lib/utils';

interface InventorySummary {
  itemCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  inventoryValueCents: number;
  lowStock: InventoryItem[];
}

/** Stock level relative to the reorder point, for the badge on each row. */
function stockState(item: InventoryItem) {
  if (item.quantityOnHand <= 0) return { tone: 'danger' as const, label: 'Out' };
  if (item.quantityOnHand <= item.reorderPoint) return { tone: 'warning' as const, label: 'Low' };
  if (item.quantityOnHand >= item.parLevel) return { tone: 'success' as const, label: 'Stocked' };
  return { tone: 'neutral' as const, label: 'OK' };
}

export default function InventoryPage() {
  const canManage = useCan('MANAGER');
  const [tab, setTab] = useState<'stock' | 'vendors'>('stock');
  const [search, setSearch] = useState('');
  const [lowOnly, setLowOnly] = useState(false);

  const { data: summary } = useSWR<InventorySummary>('/inventory/summary', fetcher);
  const { data: itemsResponse, isLoading, mutate } = useSWR<InventoryItem[]>(
    '/inventory/items?perPage=200',
    (path: string) => fetcher<InventoryItem[]>(path),
  );
  const { data: vendors, mutate: mutateVendors } = useSWR<Vendor[]>('/inventory/vendors', fetcher);

  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [adding, setAdding] = useState(false);
  const [counting, setCounting] = useState<InventoryItem | null>(null);
  const [vendorModal, setVendorModal] = useState(false);

  const items = useMemo(() => {
    const all = itemsResponse ?? [];
    const needle = search.trim().toLowerCase();
    return all
      .filter((item) => (needle ? item.name.toLowerCase().includes(needle) : true))
      .filter((item) => (lowOnly ? item.quantityOnHand <= item.reorderPoint : true));
  }, [itemsResponse, search, lowOnly]);

  return (
    <>
      <PageHeader
        title="Inventory"
        description="On-hand counts, par levels and the vendors behind them."
        actions={
          canManage && (
            <Button icon={<Icon.Plus size={16} />} onClick={() => (tab === 'stock' ? setAdding(true) : setVendorModal(true))}>
              {tab === 'stock' ? 'Add item' : 'Add vendor'}
            </Button>
          )
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <StatTile label="Items tracked" value={formatNumber(summary?.itemCount)} icon={<Icon.Box size={18} />} />
        <StatTile
          label="Low stock"
          value={formatNumber(summary?.lowStockCount)}
          hint={summary?.lowStockCount ? 'At or below reorder point' : 'Everything above par'}
          icon={<Icon.Bell size={18} />}
        />
        <StatTile label="Out of stock" value={formatNumber(summary?.outOfStockCount)} icon={<Icon.X size={18} />} />
        <StatTile
          label="Inventory value"
          value={formatCurrency(summary?.inventoryValueCents)}
          icon={<Icon.Card size={18} />}
        />
      </div>

      <Tabs
        className="mb-4"
        active={tab}
        onChange={setTab}
        tabs={[
          { value: 'stock', label: 'Stock', count: itemsResponse?.length },
          { value: 'vendors', label: 'Vendors', count: vendors?.length },
        ]}
      />

      {tab === 'stock' ? (
        <Card padded={false}>
          <div className="flex flex-wrap items-center gap-2 border-b border-ink-200 p-3">
            <SearchInput value={search} onChange={setSearch} placeholder="Search items" className="min-w-[220px] flex-1" />
            <Button
              variant={lowOnly ? 'primary' : 'outline'}
              icon={<Icon.Filter size={15} />}
              onClick={() => setLowOnly((v) => !v)}
            >
              Low stock only
            </Button>
          </div>

          {isLoading ? (
            <LoadingRows rows={6} />
          ) : items.length === 0 ? (
            <EmptyState
              title={search || lowOnly ? 'Nothing matches' : 'No inventory items yet'}
              description={search || lowOnly ? 'Try clearing the filters.' : 'Track the products you buy so counts and cost stay honest.'}
              icon={<Icon.Box size={34} />}
              action={canManage && !search && !lowOnly && <Button onClick={() => setAdding(true)}>Add an item</Button>}
            />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Item</Th>
                  <Th>Vendor</Th>
                  <Th className="text-right">On hand</Th>
                  <Th className="text-right">Par</Th>
                  <Th className="text-right">Unit cost</Th>
                  <Th className="text-right">Value</Th>
                  <Th>Status</Th>
                  {canManage && <Th />}
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const state = stockState(item);
                  return (
                    <tr key={item.id} className="transition-colors hover:bg-ink-50">
                      <Td primary label="Item">
                        <span className="block text-[13px] font-bold text-ink-950">{item.name}</span>
                        <span className="block text-[12px] text-ink-500">per {item.unit}</span>
                      </Td>
                      <Td label="Vendor" className="text-[13px]">{item.vendor?.name ?? '—'}</Td>
                      <Td label="On hand" className="text-right text-[13px] font-semibold">{item.quantityOnHand}</Td>
                      <Td label="Par" className="text-right text-[13px] text-ink-500">{item.parLevel}</Td>
                      <Td label="Unit cost" className="text-right text-[13px]">{formatCurrency(item.unitCostCents)}</Td>
                      <Td label="Value" className="text-right text-[13px] font-bold text-ink-950">
                        {formatCurrency(Math.round(item.quantityOnHand * item.unitCostCents))}
                      </Td>
                      <Td label="Status"><Badge tone={state.tone}>{state.label}</Badge></Td>
                      {canManage && (
                        <Td className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button size="sm" variant="ghost" onClick={() => setCounting(item)}>
                              Count
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setEditing(item)}
                              icon={<Icon.Edit size={15} />}
                              aria-label={`Edit ${item.name}`}
                            />
                          </div>
                        </Td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Card>
      ) : (
        <Card padded={false}>
          {!vendors ? (
            <LoadingRows rows={4} />
          ) : vendors.length === 0 ? (
            <EmptyState
              title="No vendors yet"
              description="Add the suppliers you order from to keep purchase orders tidy."
              icon={<Icon.Store size={34} />}
            />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Vendor</Th>
                  <Th>Contact</Th>
                  <Th>Email</Th>
                  <Th>Phone</Th>
                  <Th className="text-right">Items</Th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((vendor) => (
                  <tr key={vendor.id} className="transition-colors hover:bg-ink-50">
                    <Td primary label="Vendor" className="font-bold text-ink-950">{vendor.name}</Td>
                    <Td label="Contact" className="text-[13px]">{vendor.contactName ?? '—'}</Td>
                    <Td label="Email" className="text-[13px]">{vendor.email ?? '—'}</Td>
                    <Td label="Phone" className="text-[13px]">{vendor.phone ?? '—'}</Td>
                    <Td label="Items" className="text-right text-[13px]">{vendor._count?.inventoryItems ?? 0}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </Card>
      )}

      {(adding || editing) && (
        <ItemModal
          item={editing ?? undefined}
          vendors={vendors ?? []}
          onClose={() => { setAdding(false); setEditing(null); }}
          onSaved={() => { setAdding(false); setEditing(null); void mutate(); }}
        />
      )}

      {counting && (
        <CountModal
          item={counting}
          onClose={() => setCounting(null)}
          onSaved={() => { setCounting(null); void mutate(); }}
        />
      )}

      {vendorModal && (
        <VendorModal onClose={() => setVendorModal(false)} onSaved={() => { setVendorModal(false); void mutateVendors(); }} />
      )}
    </>
  );
}

function ItemModal({
  item,
  vendors,
  onClose,
  onSaved,
}: {
  item?: InventoryItem;
  vendors: Vendor[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: item?.name ?? '',
    unit: item?.unit ?? 'each',
    vendorId: item?.vendor?.id ?? '',
    quantityOnHand: String(item?.quantityOnHand ?? 0),
    parLevel: String(item?.parLevel ?? 0),
    reorderPoint: String(item?.reorderPoint ?? 0),
    unitCost: dollarsFromCents(item?.unitCostCents ?? 0),
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    setBusy(true);
    setError('');
    const body = {
      name: form.name.trim(),
      unit: form.unit.trim() || 'each',
      vendorId: form.vendorId || null,
      quantityOnHand: Number(form.quantityOnHand) || 0,
      parLevel: Number(form.parLevel) || 0,
      reorderPoint: Number(form.reorderPoint) || 0,
      unitCostCents: centsFromInput(form.unitCost),
    };
    try {
      if (item) await api.patch(`/inventory/items/${item.id}`, body);
      else await api.post('/inventory/items', body);
      notify(item ? `${body.name} updated` : `${body.name} added`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not save the item');
      setBusy(false);
    }
  }

  async function remove() {
    if (!item) return;
    setBusy(true);
    try {
      await api.delete(`/inventory/items/${item.id}`);
      notify(`${item.name} deleted`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not delete the item');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={item ? `Edit ${item.name}` : 'Add an inventory item'}
      footer={
        <>
          {item && (
            <Button variant="danger" onClick={remove} loading={busy} className="mr-auto">Delete</Button>
          )}
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} disabled={!form.name.trim()} onClick={submit}>Save</Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}
      <div className="space-y-4">
        <Field label="Item name" required>
          <Input value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Ribeye, 12oz" autoFocus />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Unit" hint="lb, case, keg, each">
            <Input value={form.unit} onChange={(e) => set('unit', e.target.value)} />
          </Field>
          <Field label="Unit cost">
            <Input prefix="$" inputMode="decimal" value={form.unitCost} onChange={(e) => set('unitCost', e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Field label="On hand">
            <Input type="number" min={0} step="0.01" value={form.quantityOnHand} onChange={(e) => set('quantityOnHand', e.target.value)} />
          </Field>
          <Field label="Par level">
            <Input type="number" min={0} step="0.01" value={form.parLevel} onChange={(e) => set('parLevel', e.target.value)} />
          </Field>
          <Field label="Reorder at">
            <Input type="number" min={0} step="0.01" value={form.reorderPoint} onChange={(e) => set('reorderPoint', e.target.value)} />
          </Field>
        </div>

        {vendors.length > 0 && (
          <Field label="Vendor">
            <Select value={form.vendorId} onChange={(e) => set('vendorId', e.target.value)}>
              <option value="">No vendor</option>
              {vendors.map((vendor) => (
                <option key={vendor.id} value={vendor.id}>{vendor.name}</option>
              ))}
            </Select>
          </Field>
        )}
      </div>
    </Modal>
  );
}

function CountModal({
  item,
  onClose,
  onSaved,
}: {
  item: InventoryItem;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [quantity, setQuantity] = useState(String(item.quantityOnHand));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    setBusy(true);
    setError('');
    try {
      await api.post(`/inventory/items/${item.id}/count`, { quantityOnHand: Number(quantity) || 0 });
      notify(`${item.name} counted`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not record the count');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={`Count ${item.name}`}
      description={`Currently ${item.quantityOnHand} ${item.unit} on hand`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} onClick={submit}>Save count</Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}
      <Field label={`New count (${item.unit})`}>
        <Input type="number" min={0} step="0.01" value={quantity} onChange={(e) => setQuantity(e.target.value)} autoFocus />
      </Field>
      <div className="mt-3 flex gap-2">
        {[-1, +1, +5, +10].map((delta) => (
          <Button
            key={delta}
            size="sm"
            variant="outline"
            onClick={() => setQuantity(String(Math.max(0, (Number(quantity) || 0) + delta)))}
          >
            {delta > 0 ? `+${delta}` : delta}
          </Button>
        ))}
      </div>
    </Modal>
  );
}

function VendorModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState({ name: '', contactName: '', email: '', phone: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    setBusy(true);
    setError('');
    try {
      await api.post('/inventory/vendors', {
        name: form.name.trim(),
        contactName: form.contactName.trim() || null,
        email: form.email.trim() || null,
        phone: form.phone.trim() || null,
      });
      notify(`${form.name} added`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not add the vendor');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Add a vendor"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} disabled={!form.name.trim()} onClick={submit}>Add vendor</Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}
      <div className="space-y-4">
        <Field label="Vendor name" required>
          <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoFocus />
        </Field>
        <Field label="Contact name">
          <Input value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Email">
            <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </Field>
          <Field label="Phone">
            <Input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Field>
        </div>
      </div>
    </Modal>
  );
}
