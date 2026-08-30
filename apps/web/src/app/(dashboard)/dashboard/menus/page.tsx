'use client';

import { useEffect, useMemo, useState } from 'react';
import useSWR from 'swr';
import { ApiError, api, fetcher } from '@/lib/api';
import { useCan } from '@/lib/session';
import type { Menu, MenuGroup, MenuItem, ModifierGroup } from '@/lib/types';
import {
  Alert,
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
  Tabs,
  Textarea,
  notify,
  statusTone,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { PageHeader } from '@/components/dashboard/Shell';
import { SearchInput } from '@/components/dashboard/widgets';
import { centsFromInput, cn, dollarsFromCents, formatCurrency, humanize } from '@/lib/utils';

export default function MenusPage() {
  const canEdit = useCan('MANAGER');
  const { data: menus, isLoading, mutate } = useSWR<Menu[]>('/menus', fetcher);
  const { data: modifierGroups, mutate: mutateModifiers } = useSWR<ModifierGroup[]>(
    '/menus/modifier-groups/all',
    fetcher,
  );

  const [tab, setTab] = useState<'items' | 'modifiers'>('items');
  const [activeMenuId, setActiveMenuId] = useState<string>('');
  const [search, setSearch] = useState('');

  const [itemModal, setItemModal] = useState<{ item?: MenuItem; groupId: string } | null>(null);
  const [groupModal, setGroupModal] = useState<{ group?: MenuGroup } | null>(null);
  const [menuModal, setMenuModal] = useState(false);
  const [modifierModal, setModifierModal] = useState<{ group?: ModifierGroup } | null>(null);

  useEffect(() => {
    if (menus?.length && !activeMenuId) setActiveMenuId(menus[0].id);
  }, [menus, activeMenuId]);

  const activeMenu = menus?.find((m) => m.id === activeMenuId) ?? menus?.[0];

  const filteredGroups = useMemo(() => {
    if (!activeMenu) return [];
    const needle = search.trim().toLowerCase();
    if (!needle) return activeMenu.groups;
    return activeMenu.groups
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            item.name.toLowerCase().includes(needle) ||
            item.description?.toLowerCase().includes(needle),
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [activeMenu, search]);

  const itemCount = activeMenu?.groups.reduce((sum, g) => sum + g.items.length, 0) ?? 0;

  async function toggleAvailability(item: MenuItem) {
    const next = item.status === 'AVAILABLE' ? 'OUT_OF_STOCK' : 'AVAILABLE';
    try {
      await api.post(`/menus/items/${item.id}/availability`, { status: next });
      notify(next === 'OUT_OF_STOCK' ? `86'd ${item.name}` : `${item.name} is back on`);
      void mutate();
    } catch (caught) {
      notify(caught instanceof ApiError ? caught.message : 'Could not update the item', 'danger');
    }
  }

  return (
    <>
      <PageHeader
        title="Menus"
        description={activeMenu ? `${activeMenu.groups.length} groups · ${itemCount} items` : undefined}
        actions={
          canEdit && (
            <>
              <Button variant="outline" icon={<Icon.Plus size={16} />} onClick={() => setMenuModal(true)}>
                New menu
              </Button>
              {activeMenu && (
                <Button icon={<Icon.Plus size={16} />} onClick={() => setGroupModal({})}>
                  Add group
                </Button>
              )}
            </>
          )
        }
      />

      <Tabs
        className="mb-4"
        active={tab}
        onChange={setTab}
        tabs={[
          { value: 'items', label: 'Items', count: itemCount },
          { value: 'modifiers', label: 'Modifier groups', count: modifierGroups?.length },
        ]}
      />

      {tab === 'items' ? (
        <>
          {isLoading ? (
            <Card padded={false}><LoadingRows rows={8} /></Card>
          ) : !menus || menus.length === 0 ? (
            <Card padded={false}>
              <EmptyState
                title="No menus yet"
                description="Create a menu, add a few groups, then start filling in items."
                icon={<Icon.Book size={34} />}
                action={canEdit && <Button onClick={() => setMenuModal(true)}>Create a menu</Button>}
              />
            </Card>
          ) : (
            <>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <Select
                  value={activeMenuId}
                  onChange={(e) => setActiveMenuId(e.target.value)}
                  className="w-auto min-w-[180px]"
                >
                  {menus.map((menu) => (
                    <option key={menu.id} value={menu.id}>
                      {menu.name}
                      {!menu.isActive ? ' (inactive)' : ''}
                    </option>
                  ))}
                </Select>
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Search items"
                  className="min-w-[220px] flex-1"
                />
              </div>

              {filteredGroups.length === 0 ? (
                <Card padded={false}>
                  <EmptyState
                    title={search ? 'Nothing matches that search' : 'This menu has no groups yet'}
                    description={search ? 'Try a different word.' : 'Groups organise the menu — Starters, Entrées, Drinks.'}
                    icon={<Icon.Book size={34} />}
                    action={canEdit && !search && <Button onClick={() => setGroupModal({})}>Add a group</Button>}
                  />
                </Card>
              ) : (
                <div className="space-y-4">
                  {filteredGroups.map((group) => (
                    <Card key={group.id} padded={false}>
                      <div className="flex items-center justify-between gap-3 border-b border-ink-200 px-5 py-3.5">
                        <div className="min-w-0">
                          <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink-950">
                            {group.name}
                            {!group.isActive && <Badge>Hidden</Badge>}
                          </h2>
                          {group.description && (
                            <p className="mt-0.5 truncate text-[12px] text-ink-500">{group.description}</p>
                          )}
                        </div>
                        {canEdit && (
                          <div className="flex shrink-0 gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setGroupModal({ group })}
                              icon={<Icon.Edit size={15} />}
                              aria-label={`Edit ${group.name}`}
                            />
                            <Button
                              size="sm"
                              variant="outline"
                              icon={<Icon.Plus size={15} />}
                              onClick={() => setItemModal({ groupId: group.id })}
                            >
                              Item
                            </Button>
                          </div>
                        )}
                      </div>

                      {group.items.length === 0 ? (
                        <p className="px-5 py-6 text-center text-[13px] text-ink-500">
                          No items in this group yet.
                        </p>
                      ) : (
                        <ul className="divide-y divide-ink-100">
                          {group.items.map((item) => (
                            <li
                              key={item.id}
                              className="flex items-center gap-3 px-5 py-3 transition-colors hover:bg-ink-50"
                            >
                              <div className="min-w-0 flex-1">
                                <p className="flex flex-wrap items-center gap-2 text-[14px] font-bold text-ink-950">
                                  {item.name}
                                  {item.popular && <Badge tone="flame">Popular</Badge>}
                                  {item.status !== 'AVAILABLE' && (
                                    <Badge tone={statusTone(item.status)}>{humanize(item.status)}</Badge>
                                  )}
                                </p>
                                {item.description && (
                                  <p className="mt-0.5 line-clamp-1 text-[12px] text-ink-500">
                                    {item.description}
                                  </p>
                                )}
                                {item.modifierGroups && item.modifierGroups.length > 0 && (
                                  <p className="mt-1 text-[11px] font-semibold text-ink-400">
                                    {item.modifierGroups.map((m) => m.modifierGroup.name).join(' · ')}
                                  </p>
                                )}
                              </div>

                              <span className="shrink-0 text-[14px] font-extrabold text-ink-950">
                                {formatCurrency(item.priceCents)}
                              </span>

                              {canEdit && (
                                <div className="flex shrink-0 gap-1">
                                  <button
                                    onClick={() => void toggleAvailability(item)}
                                    className={cn(
                                      'rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors',
                                      item.status === 'AVAILABLE'
                                        ? 'text-ink-500 hover:bg-danger-100 hover:text-danger-600'
                                        : 'bg-danger-100 text-danger-600 hover:bg-danger-100/70',
                                    )}
                                  >
                                    {item.status === 'AVAILABLE' ? '86' : 'Un-86'}
                                  </button>
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setItemModal({ item, groupId: group.id })}
                                    icon={<Icon.Edit size={15} />}
                                    aria-label={`Edit ${item.name}`}
                                  />
                                </div>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </>
      ) : (
        <Card padded={false}>
          <div className="flex items-center justify-between gap-3 border-b border-ink-200 px-5 py-3.5">
            <p className="text-[13px] text-ink-500">
              Modifier groups attach to items — temperature, add-ons, sides.
            </p>
            {canEdit && (
              <Button size="sm" icon={<Icon.Plus size={15} />} onClick={() => setModifierModal({})}>
                New group
              </Button>
            )}
          </div>

          {!modifierGroups ? (
            <LoadingRows rows={4} />
          ) : modifierGroups.length === 0 ? (
            <EmptyState
              title="No modifier groups"
              description="Create one to offer choices like temperature or add-ons."
              icon={<Icon.Menu size={34} />}
            />
          ) : (
            <ul className="divide-y divide-ink-100">
              {modifierGroups.map((group) => (
                <li key={group.id} className="flex items-start gap-3 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[14px] font-bold text-ink-950">
                      {group.name}
                      {group.isRequired && <Badge tone="flame">Required</Badge>}
                    </p>
                    <p className="mt-0.5 text-[12px] text-ink-500">
                      Choose {group.minSelections}–{group.maxSelections} ·{' '}
                      {group._count?.menuItems ?? 0} items use this
                    </p>
                    <p className="mt-1.5 flex flex-wrap gap-1.5">
                      {group.modifiers.map((modifier) => (
                        <span
                          key={modifier.id}
                          className="rounded-md bg-ink-100 px-2 py-0.5 text-[11px] font-semibold text-ink-700"
                        >
                          {modifier.name}
                          {modifier.priceCents > 0 && ` +${formatCurrency(modifier.priceCents)}`}
                        </span>
                      ))}
                    </p>
                  </div>
                  {canEdit && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setModifierModal({ group })}
                      icon={<Icon.Edit size={15} />}
                      aria-label={`Edit ${group.name}`}
                    />
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {menuModal && (
        <MenuModal onClose={() => setMenuModal(false)} onSaved={() => { setMenuModal(false); void mutate(); }} />
      )}

      {groupModal && activeMenu && (
        <GroupModal
          menuId={activeMenu.id}
          group={groupModal.group}
          onClose={() => setGroupModal(null)}
          onSaved={() => { setGroupModal(null); void mutate(); }}
        />
      )}

      {itemModal && (
        <ItemModal
          groupId={itemModal.groupId}
          item={itemModal.item}
          modifierGroups={modifierGroups ?? []}
          onClose={() => setItemModal(null)}
          onSaved={() => { setItemModal(null); void mutate(); }}
        />
      )}

      {modifierModal && (
        <ModifierGroupModal
          group={modifierModal.group}
          onClose={() => setModifierModal(null)}
          onSaved={() => { setModifierModal(null); void mutateModifiers(); void mutate(); }}
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */

function MenuModal({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    setBusy(true);
    setError('');
    try {
      await api.post('/menus', { name: name.trim(), description: description.trim() || null });
      notify(`Menu “${name}” created`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not create the menu');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="New menu"
      description="A menu holds groups of items — Brunch, Dinner, Bar."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} disabled={!name.trim()} onClick={submit}>Create menu</Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}
      <div className="space-y-4">
        <Field label="Menu name" required>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Dinner" autoFocus />
        </Field>
        <Field label="Description">
          <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
      </div>
    </Modal>
  );
}

function GroupModal({
  menuId,
  group,
  onClose,
  onSaved,
}: {
  menuId: string;
  group?: MenuGroup;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(group?.name ?? '');
  const [description, setDescription] = useState(group?.description ?? '');
  const [isActive, setIsActive] = useState(group?.isActive ?? true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    setBusy(true);
    setError('');
    const body = { name: name.trim(), description: description.trim() || null, isActive };
    try {
      if (group) await api.patch(`/menus/groups/${group.id}`, body);
      else await api.post(`/menus/${menuId}/groups`, body);
      notify(group ? 'Group updated' : `Group “${name}” added`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not save the group');
      setBusy(false);
    }
  }

  async function remove() {
    if (!group) return;
    setBusy(true);
    try {
      await api.delete(`/menus/groups/${group.id}`);
      notify('Group deleted');
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not delete the group');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={group ? `Edit ${group.name}` : 'Add a group'}
      footer={
        <>
          {group && (
            <Button variant="danger" onClick={remove} loading={busy} className="mr-auto">
              Delete
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} disabled={!name.trim()} onClick={submit}>Save</Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}
      <div className="space-y-4">
        <Field label="Group name" required>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Starters" autoFocus />
        </Field>
        <Field label="Description">
          <Textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>
        <Checkbox
          label="Show this group"
          description="Hidden groups stay on the menu but do not appear at the terminal or online."
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
        />
      </div>
    </Modal>
  );
}

function ItemModal({
  groupId,
  item,
  modifierGroups,
  onClose,
  onSaved,
}: {
  groupId: string;
  item?: MenuItem;
  modifierGroups: ModifierGroup[];
  onClose: () => void;
  onSaved: () => void;
}) {
  const [form, setForm] = useState({
    name: item?.name ?? '',
    description: item?.description ?? '',
    price: dollarsFromCents(item?.priceCents ?? 0),
    cost: dollarsFromCents(item?.costCents ?? 0),
    calories: item?.calories?.toString() ?? '',
    status: item?.status ?? 'AVAILABLE',
    popular: item?.popular ?? false,
    isTaxable: item?.isTaxable ?? true,
    tags: (item?.tags ?? []).join(', '),
    allergens: (item?.allergens ?? []).join(', '),
  });
  const [selectedModifiers, setSelectedModifiers] = useState<string[]>(
    item?.modifierGroups?.map((m) => m.modifierGroup.id) ?? [],
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function splitList(value: string) {
    return value.split(',').map((v) => v.trim()).filter(Boolean);
  }

  async function submit() {
    setBusy(true);
    setError('');
    setFieldErrors({});

    const body = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      priceCents: centsFromInput(form.price),
      costCents: form.cost ? centsFromInput(form.cost) : null,
      calories: form.calories ? Number(form.calories) : null,
      status: form.status,
      popular: form.popular,
      isTaxable: form.isTaxable,
      tags: splitList(form.tags),
      allergens: splitList(form.allergens),
      modifierGroupIds: selectedModifiers,
    };

    try {
      if (item) await api.patch(`/menus/items/${item.id}`, body);
      else await api.post(`/menus/groups/${groupId}/items`, body);
      notify(item ? `${body.name} updated` : `${body.name} added`);
      onSaved();
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
        setFieldErrors(caught.fieldErrors);
      } else {
        setError('Could not save the item');
      }
      setBusy(false);
    }
  }

  async function remove() {
    if (!item) return;
    setBusy(true);
    try {
      await api.delete(`/menus/items/${item.id}`);
      notify(`${item.name} deleted`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not delete the item');
      setBusy(false);
    }
  }

  const margin =
    centsFromInput(form.price) > 0 && centsFromInput(form.cost) > 0
      ? Math.round(((centsFromInput(form.price) - centsFromInput(form.cost)) / centsFromInput(form.price)) * 100)
      : null;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={item ? `Edit ${item.name}` : 'Add an item'}
      footer={
        <>
          {item && (
            <Button variant="danger" onClick={remove} loading={busy} className="mr-auto">
              Delete
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} disabled={!form.name.trim()} onClick={submit}>Save item</Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}

      <div className="space-y-4">
        <Field label="Item name" required error={fieldErrors.name}>
          <Input value={form.name} onChange={(e) => set('name', e.target.value)} autoFocus placeholder="Pan-Seared Salmon" />
        </Field>

        <Field label="Description" hint="Shown online and on the kitchen ticket.">
          <Textarea
            rows={2}
            value={form.description}
            onChange={(e) => set('description', e.target.value)}
            placeholder="Farro, charred broccolini, salsa verde"
          />
        </Field>

        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Price" required error={fieldErrors.priceCents}>
            <Input prefix="$" inputMode="decimal" value={form.price} onChange={(e) => set('price', e.target.value)} />
          </Field>
          <Field label="Cost" hint={margin !== null ? `${margin}% margin` : 'Optional'}>
            <Input prefix="$" inputMode="decimal" value={form.cost} onChange={(e) => set('cost', e.target.value)} />
          </Field>
          <Field label="Calories">
            <Input type="number" min={0} value={form.calories} onChange={(e) => set('calories', e.target.value)} />
          </Field>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Availability">
            <Select value={form.status} onChange={(e) => set('status', e.target.value as MenuItem['status'])}>
              <option value="AVAILABLE">Available</option>
              <option value="OUT_OF_STOCK">86&apos;d — out of stock</option>
              <option value="HIDDEN">Hidden</option>
            </Select>
          </Field>
          <Field label="Tags" hint="Comma separated: vegan, spicy">
            <Input value={form.tags} onChange={(e) => set('tags', e.target.value)} />
          </Field>
        </div>

        <Field label="Allergens" hint="Comma separated: gluten, dairy, shellfish">
          <Input value={form.allergens} onChange={(e) => set('allergens', e.target.value)} />
        </Field>

        <div className="space-y-2 rounded-lg border border-ink-200 p-3.5">
          <Checkbox
            label="Mark as popular"
            description="Highlights the item on the ordering page."
            checked={form.popular}
            onChange={(e) => set('popular', e.target.checked)}
          />
          <Checkbox
            label="Taxable"
            checked={form.isTaxable}
            onChange={(e) => set('isTaxable', e.target.checked)}
          />
        </div>

        {modifierGroups.length > 0 && (
          <div>
            <p className="mb-2 text-[13px] font-semibold text-ink-800">Modifier groups</p>
            <div className="space-y-1.5 rounded-lg border border-ink-200 p-3.5">
              {modifierGroups.map((group) => (
                <Checkbox
                  key={group.id}
                  label={group.name}
                  description={`${group.modifiers.length} options · choose ${group.minSelections}–${group.maxSelections}`}
                  checked={selectedModifiers.includes(group.id)}
                  onChange={(e) =>
                    setSelectedModifiers((prev) =>
                      e.target.checked ? [...prev, group.id] : prev.filter((id) => id !== group.id),
                    )
                  }
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

function ModifierGroupModal({
  group,
  onClose,
  onSaved,
}: {
  group?: ModifierGroup;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(group?.name ?? '');
  const [minSelections, setMin] = useState(String(group?.minSelections ?? 0));
  const [maxSelections, setMax] = useState(String(group?.maxSelections ?? 1));
  const [isRequired, setIsRequired] = useState(group?.isRequired ?? false);
  const [modifiers, setModifiers] = useState(
    group?.modifiers.map((m) => ({ name: m.name, price: dollarsFromCents(m.priceCents), isDefault: m.isDefault })) ?? [
      { name: '', price: '0.00', isDefault: false },
    ],
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function updateModifier(index: number, patch: Partial<(typeof modifiers)[number]>) {
    setModifiers((prev) => prev.map((m, i) => (i === index ? { ...m, ...patch } : m)));
  }

  async function submit() {
    setBusy(true);
    setError('');
    const body = {
      name: name.trim(),
      minSelections: Number(minSelections) || 0,
      maxSelections: Number(maxSelections) || 1,
      isRequired,
      modifiers: modifiers
        .filter((m) => m.name.trim())
        .map((m) => ({
          name: m.name.trim(),
          priceCents: centsFromInput(m.price),
          isDefault: m.isDefault,
          status: 'AVAILABLE' as const,
        })),
    };

    try {
      if (group) await api.patch(`/menus/modifier-groups/${group.id}`, body);
      else await api.post('/menus/modifier-groups', body);
      notify(group ? 'Modifier group updated' : `“${body.name}” created`);
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not save the group');
      setBusy(false);
    }
  }

  async function remove() {
    if (!group) return;
    setBusy(true);
    try {
      await api.delete(`/menus/modifier-groups/${group.id}`);
      notify('Modifier group deleted');
      onSaved();
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not delete the group');
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={group ? `Edit ${group.name}` : 'New modifier group'}
      description="Options a guest can add to an item — temperature, sides, add-ons."
      footer={
        <>
          {group && (
            <Button variant="danger" onClick={remove} loading={busy} className="mr-auto">
              Delete
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button loading={busy} disabled={!name.trim()} onClick={submit}>Save</Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}

      <div className="space-y-4">
        <Field label="Group name" required>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Add-ons" autoFocus />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Minimum selections">
            <Input type="number" min={0} max={50} value={minSelections} onChange={(e) => setMin(e.target.value)} />
          </Field>
          <Field label="Maximum selections">
            <Input type="number" min={0} max={50} value={maxSelections} onChange={(e) => setMax(e.target.value)} />
          </Field>
        </div>

        <Checkbox
          label="Required"
          description="The guest has to make a selection before adding the item."
          checked={isRequired}
          onChange={(e) => setIsRequired(e.target.checked)}
        />

        <div>
          <p className="mb-2 text-[13px] font-semibold text-ink-800">Options</p>
          <div className="space-y-2">
            {modifiers.map((modifier, index) => (
              <div key={index} className="flex items-center gap-2">
                <Input
                  value={modifier.name}
                  onChange={(e) => updateModifier(index, { name: e.target.value })}
                  placeholder="Extra cheese"
                  className="flex-1"
                />
                <Input
                  prefix="$"
                  inputMode="decimal"
                  value={modifier.price}
                  onChange={(e) => updateModifier(index, { price: e.target.value })}
                  className="w-28"
                />
                <button
                  onClick={() => setModifiers((prev) => prev.filter((_, i) => i !== index))}
                  className="rounded-lg p-2 text-ink-400 transition-colors hover:bg-danger-100 hover:text-danger-600"
                  aria-label={`Remove option ${index + 1}`}
                >
                  <Icon.Trash size={16} />
                </button>
              </div>
            ))}
          </div>
          <Button
            size="sm"
            variant="outline"
            className="mt-2"
            icon={<Icon.Plus size={15} />}
            onClick={() => setModifiers((prev) => [...prev, { name: '', price: '0.00', isDefault: false }])}
          >
            Add option
          </Button>
        </div>
      </div>
    </Modal>
  );
}
