'use client';

import { useState } from 'react';
import useSWR from 'swr';
import { ApiError, api, fetcher } from '@/lib/api';
import { useCan } from '@/lib/session';
import type { Device } from '@/lib/types';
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
  notify,
  statusTone,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/dashboard/Shell';
import { humanize, timeAgo } from '@/lib/utils';

const TYPES = ['TERMINAL', 'HANDHELD', 'KDS', 'PRINTER', 'KIOSK', 'CARD_READER'];

const TYPE_ICON: Record<string, React.ReactNode> = {
  TERMINAL: <Icon.Device size={20} />,
  HANDHELD: <Icon.Phone size={20} />,
  KDS: <Icon.Grid size={20} />,
  PRINTER: <Icon.Receipt size={20} />,
  KIOSK: <Icon.Store size={20} />,
  CARD_READER: <Icon.Card size={20} />,
};

export default function DevicesPage() {
  const canManage = useCan('MANAGER');
  const { data: devices, isLoading, mutate } = useSWR<Device[]>('/devices', fetcher, {
    refreshInterval: 60_000,
  });

  const [editing, setEditing] = useState<Device | null>(null);
  const [adding, setAdding] = useState(false);

  async function heartbeat(device: Device) {
    try {
      await api.post(`/devices/${device.id}/heartbeat`);
      notify(`${device.name} checked in`);
      void mutate();
    } catch (caught) {
      notify(caught instanceof ApiError ? caught.message : 'Could not reach the device', 'danger');
    }
  }

  const online = (devices ?? []).filter((d) => d.status === 'ONLINE').length;

  return (
    <>
      <PageHeader
        title="Devices"
        description={
          devices ? `${online} of ${devices.length} online` : 'Terminals, handhelds, kitchen displays and printers.'
        }
        actions={
          canManage && (
            <Button icon={<Icon.Plus size={16} />} onClick={() => setAdding(true)}>
              Add device
            </Button>
          )
        }
      />

      {isLoading ? (
        <Card padded={false}><LoadingRows rows={4} /></Card>
      ) : !devices || devices.length === 0 ? (
        <Card padded={false}>
          <EmptyState
            title="No devices registered"
            description="Register a terminal or kitchen display to see it here."
            icon={<Icon.Device size={34} />}
            action={canManage && <Button onClick={() => setAdding(true)}>Add a device</Button>}
          />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {devices.map((device) => (
            <Card key={device.id}>
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink-950 text-white">
                  {TYPE_ICON[device.type] ?? <Icon.Device size={20} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[15px] font-bold text-ink-950">{device.name}</p>
                  <p className="text-[12px] text-ink-500">{humanize(device.type)}</p>
                </div>
                <Badge tone={statusTone(device.status)}>{humanize(device.status)}</Badge>
              </div>

              <dl className="mt-4 space-y-1.5 border-t border-ink-100 pt-3 text-[12px]">
                <div className="flex justify-between">
                  <dt className="text-ink-500">Serial</dt>
                  <dd className="font-mono text-ink-800">{device.serialNumber ?? '—'}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-ink-500">Last seen</dt>
                  <dd className="text-ink-800">{device.lastSeenAt ? timeAgo(device.lastSeenAt) : 'Never'}</dd>
                </div>
              </dl>

              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" className="flex-1" onClick={() => void heartbeat(device)}>
                  Ping
                </Button>
                {canManage && (
                  <Button size="sm" variant="ghost" onClick={() => setEditing(device)} icon={<Icon.Edit size={15} />}>
                    Edit
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {(adding || editing) && (
        <DeviceModal
          device={editing ?? undefined}
          onClose={() => { setAdding(false); setEditing(null); }}
          onSaved={() => { setAdding(false); setEditing(null); void mutate(); }}
        />
      )}
    </>
  );
}

function DeviceModal({
  device,
  onClose,
  onSaved,
}: {
  device?: Device;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: device?.name ?? '',
    type: device?.type ?? 'TERMINAL',
    serialNumber: device?.serialNumber ?? '',
    status: device?.status ?? 'NEEDS_SETUP',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    setBusy(true);
    setError('');
    const body = {
      name: form.name.trim(),
      type: form.type,
      serialNumber: form.serialNumber.trim() || null,
      status: form.status,
    };
    try {
      if (device) await api.patch(`/devices/${device.id}`, body);
      else await api.post('/devices', body);
      notify(device ? 'Device updated' : `${body.name} registered`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not save the device');
      setBusy(false);
    }
  }

  async function remove() {
    if (!device) return;
    setBusy(true);
    try {
      await api.delete(`/devices/${device.id}`);
      notify('Device removed');
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not remove the device');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={device ? `Edit ${device.name}` : 'Add a device'}
      footer={
        <>
          {device && (
            <Button variant="danger" onClick={remove} loading={busy} className="mr-auto">Remove</Button>
          )}
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} disabled={!form.name.trim()} onClick={submit}>Save</Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}
      <div className="space-y-4">
        <Field label="Device name" required>
          <Input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Front Terminal"
            autoFocus
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Type">
            <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              {TYPES.map((type) => (
                <option key={type} value={type}>{humanize(type)}</option>
              ))}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="ONLINE">Online</option>
              <option value="OFFLINE">Offline</option>
              <option value="NEEDS_SETUP">Needs setup</option>
            </Select>
          </Field>
        </div>
        <Field label="Serial number">
          <Input
            value={form.serialNumber}
            onChange={(e) => setForm({ ...form, serialNumber: e.target.value })}
            placeholder="TS-0042-9931"
          />
        </Field>
      </div>
    </Modal>
  );
}
