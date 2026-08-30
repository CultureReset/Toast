'use client';

import { useState } from 'react';
import Link from 'next/link';
import useSWR from 'swr';
import { ApiError, api, fetcher } from '@/lib/api';
import { useCan } from '@/lib/session';
import type { RestaurantTable, Section, TableStatus } from '@/lib/types';
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  Select,
  Skeleton,
  Tabs,
  notify,
  statusTone,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/dashboard/Shell';
import { cn, formatCurrency, humanize, timeAgo } from '@/lib/utils';

interface FloorData {
  sections: Section[];
  tables: RestaurantTable[];
}

const STATUSES: TableStatus[] = ['AVAILABLE', 'SEATED', 'DIRTY', 'RESERVED', 'OUT_OF_SERVICE'];

const TABLE_FILL: Record<TableStatus, string> = {
  AVAILABLE: 'bg-white border-ink-300 text-ink-700',
  SEATED: 'bg-[#e2edfb] border-[#1f5fa9] text-[#1f5fa9]',
  DIRTY: 'bg-[#fdf0d9] border-[var(--color-amber-alt)] text-[var(--color-amber-alt)]',
  RESERVED: 'bg-flame-100 border-flame-500 text-flame-600',
  OUT_OF_SERVICE: 'bg-ink-100 border-ink-300 text-ink-400',
};

export default function FloorPage() {
  const canManage = useCan('MANAGER');
  const { data, isLoading, mutate } = useSWR<FloorData>('/floor', fetcher, { refreshInterval: 20_000 });

  const [sectionId, setSectionId] = useState<string>('all');
  const [selected, setSelected] = useState<RestaurantTable | null>(null);
  const [addOpen, setAddOpen] = useState(false);

  const sections = data?.sections ?? [];
  const tables = data?.tables ?? [];
  const visible = sectionId === 'all' ? tables : tables.filter((t) => t.sectionId === sectionId);

  const counts = STATUSES.map((status) => ({
    status,
    count: tables.filter((t) => t.status === status).length,
  }));

  async function setStatus(table: RestaurantTable, status: TableStatus) {
    try {
      await api.patch(`/floor/${table.id}`, { status });
      notify(`Table ${table.name} → ${humanize(status)}`);
      setSelected(null);
      void mutate();
    } catch (caught) {
      notify(caught instanceof ApiError ? caught.message : 'Could not update the table', 'danger');
    }
  }

  return (
    <>
      <PageHeader
        title="Floor plan"
        description="Live table states with the open check on each one."
        actions={
          canManage && (
            <Button icon={<Icon.Plus size={16} />} onClick={() => setAddOpen(true)}>
              Add table
            </Button>
          )
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {counts.map((entry) => (
          <div key={entry.status} className="card p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-500">
              {humanize(entry.status)}
            </p>
            <p className="mt-1 text-[22px] font-extrabold leading-none text-ink-950">{entry.count}</p>
          </div>
        ))}
      </div>

      <Card padded={false}>
        <Tabs
          className="px-3"
          active={sectionId}
          onChange={setSectionId}
          tabs={[
            { value: 'all', label: 'All sections', count: tables.length },
            ...sections.map((section) => ({
              value: section.id,
              label: section.name,
              count: tables.filter((t) => t.sectionId === section.id).length,
            })),
          ]}
        />

        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <Skeleton key={i} className="aspect-square" />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <EmptyState
            title="No tables in this section"
            description="Add tables to build out the floor plan."
            icon={<Icon.Grid size={34} />}
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
            {visible.map((table) => (
              <button
                key={table.id}
                onClick={() => setSelected(table)}
                className={cn(
                  'flex aspect-square flex-col items-center justify-center gap-1 border-2 p-2 transition-all hover:-translate-y-0.5 hover:shadow-md',
                  table.shape === 'circle' ? 'rounded-full' : 'rounded-xl',
                  TABLE_FILL[table.status],
                )}
              >
                <span className="text-[18px] font-extrabold leading-none">{table.name}</span>
                <span className="text-[11px] font-semibold opacity-80">{table.seats} seats</span>
                {table.openOrder && (
                  <span className="mt-0.5 text-[11px] font-bold">
                    {formatCurrency(table.openOrder.totalCents)}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </Card>

      {selected && (
        <Modal
          open
          onClose={() => setSelected(null)}
          title={`Table ${selected.name}`}
          description={`${selected.seats} seats · ${humanize(selected.status)}`}
          footer={<Button variant="ghost" onClick={() => setSelected(null)}>Close</Button>}
        >
          {selected.openOrder ? (
            <div className="mb-5 rounded-xl border border-ink-200 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[14px] font-bold text-ink-950">Check #{selected.openOrder.orderNumber}</p>
                  <p className="mt-0.5 text-[12px] text-ink-500">
                    {selected.openOrder.guestCount} guests · opened {timeAgo(selected.openOrder.openedAt)}
                    {selected.openOrder.server && ` · ${selected.openOrder.server.firstName}`}
                  </p>
                </div>
                <p className="text-[16px] font-extrabold text-ink-950">
                  {formatCurrency(selected.openOrder.totalCents)}
                </p>
              </div>
              <Link href={`/dashboard/orders?order=${selected.openOrder.id}`} className="mt-3 block">
                <Button variant="outline" size="sm" className="w-full">
                  Open the check
                </Button>
              </Link>
            </div>
          ) : (
            <Alert tone="info" className="mb-5">
              No open check on this table.
            </Alert>
          )}

          <p className="mb-2 text-[13px] font-bold text-ink-900">Set status</p>
          <div className="grid grid-cols-2 gap-2">
            {STATUSES.map((status) => (
              <button
                key={status}
                onClick={() => void setStatus(selected, status)}
                disabled={status === selected.status}
                className={cn(
                  'rounded-lg border px-3 py-2.5 text-left text-[13px] font-semibold transition-colors',
                  status === selected.status
                    ? 'border-flame-500 bg-flame-50 text-flame-600'
                    : 'border-ink-200 text-ink-700 hover:bg-ink-50',
                )}
              >
                <Badge tone={statusTone(status)}>{humanize(status)}</Badge>
              </button>
            ))}
          </div>
        </Modal>
      )}

      {addOpen && (
        <AddTableModal
          sections={sections}
          onClose={() => setAddOpen(false)}
          onAdded={() => {
            setAddOpen(false);
            void mutate();
          }}
        />
      )}
    </>
  );
}

function AddTableModal({
  sections,
  onClose,
  onAdded,
}: {
  sections: Section[];
  onClose: () => void;
  onAdded: () => void;
}) {
  const [name, setName] = useState('');
  const [seats, setSeats] = useState('4');
  const [sectionId, setSectionId] = useState(sections[0]?.id ?? '');
  const [shape, setShape] = useState('square');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    setBusy(true);
    setError('');
    try {
      await api.post('/floor', {
        name: name.trim(),
        seats: Number(seats) || 4,
        sectionId: sectionId || null,
        shape,
      });
      notify(`Table ${name} added`);
      onAdded();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not add the table');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Add a table"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} disabled={!name.trim()} onClick={submit}>Add table</Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}
      <div className="space-y-4">
        <Field label="Table name" required>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="12" autoFocus />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Seats">
            <Input type="number" min={1} max={50} value={seats} onChange={(e) => setSeats(e.target.value)} />
          </Field>
          <Field label="Shape">
            <Select value={shape} onChange={(e) => setShape(e.target.value)}>
              <option value="square">Square</option>
              <option value="circle">Round</option>
              <option value="rect">Rectangle</option>
            </Select>
          </Field>
        </div>
        {sections.length > 0 && (
          <Field label="Section">
            <Select value={sectionId} onChange={(e) => setSectionId(e.target.value)}>
              <option value="">No section</option>
              {sections.map((section) => (
                <option key={section.id} value={section.id}>{section.name}</option>
              ))}
            </Select>
          </Field>
        )}
      </div>
    </Modal>
  );
}
