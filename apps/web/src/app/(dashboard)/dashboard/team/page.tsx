'use client';

import { useEffect, useState } from 'react';
import useSWR from 'swr';
import { ApiError, api, fetcher, getPaginated } from '@/lib/api';
import { useCan, useSession } from '@/lib/session';
import type { PageMeta, Role, TeamMember, TimeEntry } from '@/lib/types';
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
  Tabs,
  Td,
  Th,
  notify,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/dashboard/Shell';
import { Pagination, SearchInput, StatTile } from '@/components/dashboard/widgets';
import { centsFromInput, dollarsFromCents, formatCurrency, formatDate, humanize } from '@/lib/utils';

const ROLES: Role[] = ['OWNER', 'ADMIN', 'MANAGER', 'SERVER', 'BARTENDER', 'KITCHEN', 'CASHIER', 'READ_ONLY'];

const ROLE_TONE: Record<Role, 'flame' | 'info' | 'neutral' | 'success'> = {
  OWNER: 'flame',
  ADMIN: 'flame',
  MANAGER: 'info',
  SERVER: 'success',
  BARTENDER: 'success',
  KITCHEN: 'neutral',
  CASHIER: 'success',
  READ_ONLY: 'neutral',
};

export default function TeamPage() {
  const canManage = useCan('MANAGER');
  const [tab, setTab] = useState<'staff' | 'timeclock'>('staff');

  return (
    <>
      <PageHeader title="Team" description="Staff, roles, pay rates and the time clock." />
      <Tabs
        className="mb-4"
        active={tab}
        onChange={setTab}
        tabs={[
          { value: 'staff', label: 'Staff' },
          { value: 'timeclock', label: 'Time clock' },
        ]}
      />
      {tab === 'staff' ? <StaffTab canManage={canManage} /> : <TimeClockTab canManage={canManage} />}
    </>
  );
}

/* ------------------------------------------------------------------ */

function StaffTab({ canManage }: { canManage: boolean }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [role, setRole] = useState('ALL');
  const [rows, setRows] = useState<TeamMember[]>([]);
  const [meta, setMeta] = useState<PageMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<TeamMember | null>(null);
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
    getPaginated<TeamMember>('/team', {
      page,
      perPage: 25,
      search: debounced,
      ...(role !== 'ALL' ? { role } : {}),
    })
      .then((result) => {
        if (cancelled) return;
        setRows(result.data);
        setMeta(result.meta);
        setError('');
      })
      .catch((caught) => {
        if (!cancelled) setError(caught instanceof ApiError ? caught.message : 'Could not load the team');
      })
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [page, debounced, role, version]);

  const reload = () => setVersion((v) => v + 1);

  return (
    <>
      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-2 border-b border-ink-200 p-3">
          <SearchInput value={search} onChange={setSearch} placeholder="Name or email" className="min-w-[220px] flex-1" />
          <Select value={role} onChange={(e) => { setRole(e.target.value); setPage(1); }} className="w-auto">
            <option value="ALL">All roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>{humanize(r)}</option>
            ))}
          </Select>
          {canManage && (
            <Button icon={<Icon.Plus size={16} />} onClick={() => setAdding(true)}>
              Add member
            </Button>
          )}
        </div>

        {error && <div className="p-4"><Alert>{error}</Alert></div>}

        {loading ? (
          <LoadingRows rows={6} />
        ) : rows.length === 0 ? (
          <EmptyState
            title="No team members match"
            description="Try clearing the filters, or add someone new."
            icon={<Icon.Users size={34} />}
          />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th>Name</Th>
                  <Th>Role</Th>
                  <Th>Job title</Th>
                  <Th className="text-right">Rate</Th>
                  <Th>Status</Th>
                  <Th>Last sign-in</Th>
                  {canManage && <Th />}
                </tr>
              </thead>
              <tbody>
                {rows.map((member) => (
                  <tr key={member.id} className="transition-colors hover:bg-ink-50">
                    <Td primary label="Name">
                      <div className="flex items-center gap-2.5">
                        <Avatar name={`${member.firstName} ${member.lastName}`} src={member.avatarUrl} size={32} />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-bold text-ink-950">
                            {member.firstName} {member.lastName}
                          </p>
                          <p className="truncate text-[12px] text-ink-500">{member.email}</p>
                        </div>
                      </div>
                    </Td>
                    <Td label="Role"><Badge tone={ROLE_TONE[member.role]}>{humanize(member.role)}</Badge></Td>
                    <Td label="Job title" className="text-[13px]">{member.jobTitle ?? '—'}</Td>
                    <Td label="Rate" className="text-right text-[13px]">
                      {member.hourlyRateCents ? `${formatCurrency(member.hourlyRateCents)}/hr` : '—'}
                    </Td>
                    <Td label="Status">
                      <Badge tone={member.isActive ? 'success' : 'neutral'}>
                        {member.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </Td>
                    <Td label="Last sign-in" className="whitespace-nowrap text-[12px] text-ink-500">
                      {member.lastLoginAt ? formatDate(member.lastLoginAt, 'datetime') : 'Never'}
                    </Td>
                    {canManage && (
                      <Td className="text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setEditing(member)}
                          icon={<Icon.Edit size={15} />}
                          aria-label={`Edit ${member.firstName}`}
                        />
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

      {(adding || editing) && (
        <MemberModal
          member={editing ?? undefined}
          onClose={() => { setAdding(false); setEditing(null); }}
          onSaved={() => { setAdding(false); setEditing(null); reload(); }}
        />
      )}
    </>
  );
}

function MemberModal({
  member,
  onClose,
  onSaved,
}: {
  member?: TeamMember;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { user } = useSession();
  const [form, setForm] = useState({
    firstName: member?.firstName ?? '',
    lastName: member?.lastName ?? '',
    email: member?.email ?? '',
    password: '',
    phone: member?.phone ?? '',
    jobTitle: member?.jobTitle ?? '',
    role: member?.role ?? ('SERVER' as Role),
    rate: dollarsFromCents(member?.hourlyRateCents ?? 0),
    pin: '',
    isActive: member?.isActive ?? true,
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

    const shared = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      phone: form.phone.trim() || null,
      jobTitle: form.jobTitle.trim() || null,
      role: form.role,
      hourlyRateCents: form.rate ? centsFromInput(form.rate) : null,
      ...(form.pin ? { pin: form.pin } : {}),
    };

    try {
      if (member) {
        await api.patch(`/team/${member.id}`, { ...shared, isActive: form.isActive });
        notify(`${shared.firstName} updated`);
      } else {
        await api.post('/team', {
          ...shared,
          email: form.email.trim().toLowerCase(),
          password: form.password,
        });
        notify(`${shared.firstName} added to the team`);
      }
      onSaved();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
        setFieldErrors(caught.fieldErrors);
      } else {
        setError('Could not save this team member');
      }
      setBusy(false);
    }
  }

  async function remove() {
    if (!member) return;
    setBusy(true);
    try {
      await api.delete(`/team/${member.id}`);
      notify(`${member.firstName} removed from this location`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not remove this member');
      setBusy(false);
    }
  }

  const isSelf = member?.id === user?.id;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={member ? `${member.firstName} ${member.lastName}` : 'Add a team member'}
      description={member ? member.email : 'They will be able to sign in right away.'}
      footer={
        <>
          {member && !isSelf && (
            <Button variant="danger" onClick={remove} loading={busy} className="mr-auto">
              Remove
            </Button>
          )}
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

        {!member && (
          <>
            <Field label="Email" required error={fieldErrors.email}>
              <Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
            </Field>
            <Field
              label="Temporary password"
              required
              hint="8+ characters with upper, lower and a number. They can change it after signing in."
              error={fieldErrors.password}
            >
              <Input type="text" value={form.password} onChange={(e) => set('password', e.target.value)} />
            </Field>
          </>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Field label="Role" error={fieldErrors.role}>
            <Select value={form.role} onChange={(e) => set('role', e.target.value as Role)}>
              {ROLES.map((r) => (
                <option key={r} value={r}>{humanize(r)}</option>
              ))}
            </Select>
          </Field>
          <Field label="Job title">
            <Input value={form.jobTitle} onChange={(e) => set('jobTitle', e.target.value)} placeholder="Server" />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Hourly rate" error={fieldErrors.hourlyRateCents}>
            <Input prefix="$" inputMode="decimal" value={form.rate} onChange={(e) => set('rate', e.target.value)} />
          </Field>
          <Field label="Phone">
            <Input type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </Field>
        </div>

        <Field
          label={member ? 'New POS PIN' : 'POS PIN'}
          hint="4–6 digits for quick sign-in at the terminal. Leave blank to keep the current one."
          error={fieldErrors.pin}
        >
          <Input
            inputMode="numeric"
            maxLength={6}
            value={form.pin}
            onChange={(e) => set('pin', e.target.value.replace(/\D/g, ''))}
            placeholder="••••"
          />
        </Field>

        {member && !isSelf && (
          <Checkbox
            label="Active"
            description="Inactive accounts cannot sign in or clock in."
            checked={form.isActive}
            onChange={(e) => set('isActive', e.target.checked)}
          />
        )}
      </div>
    </Modal>
  );
}

/* ------------------------------------------------------------------ */

interface TimeClockResponse {
  entries: TimeEntry[];
  totals: { hours: number; laborCostCents: number; onShift: number };
}

function TimeClockTab({ canManage }: { canManage: boolean }) {
  const [days, setDays] = useState(0);
  const from = new Date();
  from.setDate(from.getDate() - days);
  from.setHours(0, 0, 0, 0);
  const to = new Date();
  to.setHours(23, 59, 59, 999);

  const key = `/labor/time-entries?from=${from.toISOString()}&to=${to.toISOString()}`;
  const { data, isLoading, mutate } = useSWR<TimeClockResponse>(key, fetcher, { refreshInterval: 60_000 });

  async function clockOut(entry: TimeEntry) {
    try {
      await api.post('/labor/clock-out', { entryId: entry.id });
      notify(`${entry.user.firstName} clocked out`);
      void mutate();
    } catch (caught) {
      notify(caught instanceof ApiError ? caught.message : 'Could not clock out', 'danger');
    }
  }

  return (
    <>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <StatTile label="On shift now" value={String(data?.totals.onShift ?? 0)} icon={<Icon.Clock size={18} />} />
        <StatTile label="Hours" value={String(data?.totals.hours ?? 0)} icon={<Icon.Clock size={18} />} />
        <StatTile
          label="Labor cost"
          value={formatCurrency(data?.totals.laborCostCents ?? 0)}
          icon={<Icon.Card size={18} />}
        />
      </div>

      <Card padded={false}>
        <div className="flex items-center justify-between gap-3 border-b border-ink-200 p-3">
          <Select value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-auto">
            <option value={0}>Today</option>
            <option value={6}>Last 7 days</option>
            <option value={13}>Last 14 days</option>
            <option value={29}>Last 30 days</option>
          </Select>
          <Button variant="outline" size="sm" icon={<Icon.Refresh size={15} />} onClick={() => void mutate()}>
            Refresh
          </Button>
        </div>

        {isLoading ? (
          <LoadingRows rows={5} />
        ) : !data || data.entries.length === 0 ? (
          <EmptyState
            title="No shifts in this range"
            description="Time entries appear here as staff clock in at the terminal."
            icon={<Icon.Clock size={34} />}
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Employee</Th>
                <Th>Job</Th>
                <Th>Clock in</Th>
                <Th>Clock out</Th>
                <Th className="text-right">Hours</Th>
                <Th className="text-right">Labor cost</Th>
                <Th className="text-right">Tips</Th>
                {canManage && <Th />}
              </tr>
            </thead>
            <tbody>
              {data.entries.map((entry) => (
                <tr key={entry.id} className="transition-colors hover:bg-ink-50">
                  <Td primary label="Employee">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={`${entry.user.firstName} ${entry.user.lastName}`} src={entry.user.avatarUrl} size={30} />
                      <span className="text-[13px] font-bold text-ink-950">
                        {entry.user.firstName} {entry.user.lastName}
                      </span>
                    </div>
                  </Td>
                  <Td label="Job" className="text-[13px]">{entry.jobTitle ?? '—'}</Td>
                  <Td label="Clock in" className="whitespace-nowrap text-[13px]">{formatDate(entry.clockInAt, 'datetime')}</Td>
                  <Td label="Clock out" className="whitespace-nowrap text-[13px]">
                    {entry.clockOutAt ? (
                      formatDate(entry.clockOutAt, 'datetime')
                    ) : (
                      <Badge tone="success">On shift</Badge>
                    )}
                  </Td>
                  <Td label="Hours" className="text-right text-[13px] font-semibold">{entry.hours}</Td>
                  <Td label="Labor cost" className="text-right text-[13px]">{formatCurrency(entry.laborCostCents)}</Td>
                  <Td label="Tips" className="text-right text-[13px]">{formatCurrency(entry.declaredTipsCents)}</Td>
                  {canManage && (
                    <Td className="text-right">
                      {!entry.clockOutAt && (
                        <Button size="sm" variant="outline" onClick={() => void clockOut(entry)}>
                          Clock out
                        </Button>
                      )}
                    </Td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  );
}
