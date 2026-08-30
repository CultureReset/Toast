'use client';

import { use, useMemo, useState } from 'react';
import useSWR from 'swr';
import { ApiError, api } from '@/lib/api';
import { Logo } from '@/components/marketing/Logo';
import {
  Alert,
  Badge,
  Button,
  Field,
  Input,
  Modal,
  Select,
  Skeleton,
  Textarea,
  notify,
} from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { cn, formatCurrency } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/* Types for the public storefront payload                             */
/* ------------------------------------------------------------------ */

interface PublicModifier { id: string; name: string; priceCents: number; isDefault: boolean }
interface PublicModifierGroup {
  id: string;
  name: string;
  minSelections: number;
  maxSelections: number;
  isRequired: boolean;
  modifiers: PublicModifier[];
}
interface PublicItem {
  id: string;
  name: string;
  description?: string | null;
  priceCents: number;
  imageUrl?: string | null;
  calories?: number | null;
  allergens: string[];
  tags: string[];
  popular: boolean;
  status: string;
  modifierGroups: { modifierGroup: PublicModifierGroup }[];
}
interface PublicGroup { id: string; name: string; description?: string | null; items: PublicItem[] }
interface PublicMenu { id: string; name: string; description?: string | null; groups: PublicGroup[] }
interface PublicRestaurant {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  phone?: string | null;
  addressLine1?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  onlineOrderingEnabled: boolean;
  deliveryEnabled: boolean;
  curbsideEnabled: boolean;
  tippingEnabled: boolean;
  defaultPrepMinutes: number;
  deliveryFeeCents: number;
  deliveryMinimumCents: number;
  hours: { dayOfWeek: number; opensAt: string; closesAt: string; isClosed: boolean }[];
}

interface CartLine {
  key: string;
  menuItemId: string;
  name: string;
  unitPriceCents: number;
  quantity: number;
  modifierIds: string[];
  modifierNames: string[];
  modifiersCents: number;
  notes?: string;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/* ------------------------------------------------------------------ */

export default function StorefrontPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);

  type StorefrontPayload = { restaurant: PublicRestaurant; menus: PublicMenu[] };

  const { data, error, isLoading } = useSWR<StorefrontPayload>(`/storefront/${slug}`, (path: string) =>
    api.get<StorefrontPayload>(path, { anonymous: true }),
  );

  const [cart, setCart] = useState<CartLine[]>([]);
  const [customizing, setCustomizing] = useState<PublicItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [placed, setPlaced] = useState<{ orderNumber: number; totalCents: number; minutes: number } | null>(null);

  const subtotalCents = cart.reduce(
    (sum, line) => sum + (line.unitPriceCents + line.modifiersCents) * line.quantity,
    0,
  );
  const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0);

  function addToCart(line: Omit<CartLine, 'key'>) {
    const key = `${line.menuItemId}:${[...line.modifierIds].sort().join(',')}:${line.notes ?? ''}`;
    setCart((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) => (l.key === key ? { ...l, quantity: l.quantity + line.quantity } : l));
      }
      return [...prev, { ...line, key }];
    });
    notify(`${line.name} added`);
  }

  function setQuantity(key: string, quantity: number) {
    setCart((prev) =>
      quantity <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, quantity } : l)),
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl space-y-4 p-6">
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-8 w-48" />
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  }

  if (error || !data) {
    // Only a 404 means the slug is wrong. Anything else is transient, and
    // telling the guest the restaurant does not exist would be misleading.
    const missing = error instanceof ApiError && error.status === 404;

    return (
      <div className="grid min-h-screen place-items-center p-6">
        <div className="max-w-md text-center">
          <Logo href="/" className="mx-auto mb-6" />
          <h1 className="text-2xl">
            {missing ? 'We could not find that restaurant' : 'We could not load the menu'}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-600">
            {missing
              ? 'The link may be out of date, or the restaurant may no longer be taking online orders.'
              : error instanceof ApiError && error.message
                ? error.message
                : 'Something went wrong on our end. Please try again in a moment.'}
          </p>
          {!missing && (
            <Button size="lg" className="mt-8" onClick={() => window.location.reload()}>
              Try again
            </Button>
          )}
        </div>
      </div>
    );
  }

  const { restaurant, menus } = data;
  const address = [restaurant.addressLine1, restaurant.city, restaurant.state, restaurant.postalCode]
    .filter(Boolean)
    .join(', ');

  if (placed) {
    return (
      <div className="grid min-h-screen place-items-center p-6">
        <div className="max-w-md text-center">
          <span className="mx-auto mb-6 grid h-16 w-16 place-items-center rounded-full bg-sage-100 text-sage-600">
            <Icon.Check size={32} strokeWidth={2.6} />
          </span>
          <h1 className="text-[30px] leading-tight">Order #{placed.orderNumber} is in</h1>
          <p className="mt-3 text-[16px] leading-relaxed text-ink-600">
            {restaurant.name} is working on it now. Estimated ready in about{' '}
            <strong className="text-ink-900">{placed.minutes} minutes</strong>.
          </p>
          <p className="mt-6 text-[24px] font-extrabold text-ink-950">{formatCurrency(placed.totalCents)}</p>
          {restaurant.phone && (
            <p className="mt-4 text-[13px] text-ink-500">Questions? Call {restaurant.phone}</p>
          )}
          <Button
            size="lg"
            variant="outline"
            className="mt-8"
            onClick={() => { setPlaced(null); setCart([]); }}
          >
            Order something else
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-50 pb-28">
      {/* ---- Header ---- */}
      <header className="border-b border-ink-200 bg-white">
        <div className="mx-auto max-w-5xl px-5 py-4">
          <Logo href="/" />
        </div>
      </header>

      <div className="bg-gradient-to-b from-flame-50 to-ink-50">
        <div className="mx-auto max-w-5xl px-5 py-10">
          <h1 className="text-[34px] leading-tight tracking-tight">{restaurant.name}</h1>
          {restaurant.description && (
            <p className="mt-3 max-w-2xl text-[16px] leading-relaxed text-ink-600">{restaurant.description}</p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-ink-600">
            {address && (
              <span className="flex items-center gap-1.5">
                <Icon.Pin size={15} className="text-flame-600" />
                {address}
              </span>
            )}
            {restaurant.phone && (
              <span className="flex items-center gap-1.5">
                <Icon.Phone size={15} className="text-flame-600" />
                {restaurant.phone}
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Icon.Clock size={15} className="text-flame-600" />
              About {restaurant.defaultPrepMinutes} min
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <Badge tone="success">Pickup</Badge>
            {restaurant.deliveryEnabled && (
              <Badge tone="info">
                Delivery · {formatCurrency(restaurant.deliveryFeeCents)}
              </Badge>
            )}
            {restaurant.curbsideEnabled && <Badge tone="flame">Curbside</Badge>}
            {!restaurant.onlineOrderingEnabled && <Badge tone="danger">Not accepting orders</Badge>}
          </div>

          {restaurant.hours.length > 0 && (
            <details className="mt-5 max-w-xs">
              <summary className="cursor-pointer text-[13px] font-bold text-ink-800">Hours</summary>
              <ul className="mt-2 space-y-1">
                {restaurant.hours.map((hour) => (
                  <li key={hour.dayOfWeek} className="flex justify-between text-[13px] text-ink-600">
                    <span>{DAYS[hour.dayOfWeek]}</span>
                    <span>{hour.isClosed ? 'Closed' : `${hour.opensAt} – ${hour.closesAt}`}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      </div>

      {/* ---- Menu ---- */}
      <main className="mx-auto max-w-5xl px-5 py-8">
        {!restaurant.onlineOrderingEnabled && (
          <Alert tone="warning" className="mb-6">
            {restaurant.name} is not taking online orders right now. Please call ahead.
          </Alert>
        )}

        {menus.map((menu) => (
          <section key={menu.id} className="mb-10">
            <h2 className="text-[24px]">{menu.name}</h2>
            {menu.description && <p className="mt-1 text-[14px] text-ink-600">{menu.description}</p>}

            {menu.groups.map((group) => (
              <div key={group.id} className="mt-7">
                <h3 className="text-[17px]">{group.name}</h3>
                {group.description && <p className="mt-1 text-[13px] text-ink-500">{group.description}</p>}

                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {group.items.map((item) => {
                    const soldOut = item.status === 'OUT_OF_STOCK';
                    const hasOptions = item.modifierGroups.length > 0;

                    return (
                      <button
                        key={item.id}
                        disabled={soldOut || !restaurant.onlineOrderingEnabled}
                        onClick={() =>
                          hasOptions
                            ? setCustomizing(item)
                            : addToCart({
                                menuItemId: item.id,
                                name: item.name,
                                unitPriceCents: item.priceCents,
                                quantity: 1,
                                modifierIds: [],
                                modifierNames: [],
                                modifiersCents: 0,
                              })
                        }
                        className={cn(
                          'flex items-start justify-between gap-4 rounded-xl border border-ink-200 bg-white p-4 text-left transition-all',
                          soldOut || !restaurant.onlineOrderingEnabled
                            ? 'cursor-not-allowed opacity-55'
                            : 'hover:-translate-y-0.5 hover:border-flame-300 hover:shadow-md',
                        )}
                      >
                        <div className="min-w-0">
                          <p className="flex flex-wrap items-center gap-2 text-[15px] font-bold text-ink-950">
                            {item.name}
                            {item.popular && <Badge tone="flame">Popular</Badge>}
                            {soldOut && <Badge tone="danger">Sold out</Badge>}
                          </p>
                          {item.description && (
                            <p className="mt-1 text-[13px] leading-relaxed text-ink-600">{item.description}</p>
                          )}
                          <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-ink-500">
                            {item.calories != null && <span>{item.calories} cal</span>}
                            {item.allergens.length > 0 && <span>Contains {item.allergens.join(', ')}</span>}
                            {hasOptions && <span className="font-semibold text-flame-600">Choices available</span>}
                          </p>
                        </div>
                        <span className="shrink-0 text-[15px] font-extrabold text-ink-950">
                          {formatCurrency(item.priceCents)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        ))}
      </main>

      {/* ---- Sticky cart bar ---- */}
      {itemCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-200 bg-white p-3 shadow-[0_-4px_16px_rgba(13,17,23,0.06)]">
          <div className="mx-auto flex max-w-5xl items-center gap-3">
            <div className="flex-1">
              <p className="text-[13px] font-bold text-ink-950">
                {itemCount} {itemCount === 1 ? 'item' : 'items'}
              </p>
              <p className="text-[12px] text-ink-500">{formatCurrency(subtotalCents)} subtotal</p>
            </div>
            <Button variant="outline" onClick={() => setCartOpen(true)}>
              View cart
            </Button>
            <Button icon={<Icon.Cart size={16} />} onClick={() => setCheckingOut(true)}>
              Checkout
            </Button>
          </div>
        </div>
      )}

      {customizing && (
        <CustomizeModal
          item={customizing}
          onClose={() => setCustomizing(null)}
          onAdd={(line) => {
            addToCart(line);
            setCustomizing(null);
          }}
        />
      )}

      {cartOpen && (
        <Modal
          open
          onClose={() => setCartOpen(false)}
          title="Your order"
          description={`${itemCount} ${itemCount === 1 ? 'item' : 'items'} from ${restaurant.name}`}
          footer={
            <>
              <Button variant="ghost" onClick={() => setCartOpen(false)}>Keep browsing</Button>
              <Button onClick={() => { setCartOpen(false); setCheckingOut(true); }}>
                Checkout · {formatCurrency(subtotalCents)}
              </Button>
            </>
          }
        >
          <ul className="divide-y divide-ink-100">
            {cart.map((line) => (
              <li key={line.key} className="flex items-start gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-bold text-ink-950">{line.name}</p>
                  {line.modifierNames.length > 0 && (
                    <p className="mt-0.5 text-[12px] text-ink-500">{line.modifierNames.join(', ')}</p>
                  )}
                  {line.notes && <p className="mt-0.5 text-[12px] italic text-ink-500">“{line.notes}”</p>}
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    onClick={() => setQuantity(line.key, line.quantity - 1)}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-ink-200 text-ink-600 hover:bg-ink-50"
                    aria-label={`Remove one ${line.name}`}
                  >
                    <Icon.Minus size={14} />
                  </button>
                  <span className="w-6 text-center text-[13px] font-bold">{line.quantity}</span>
                  <button
                    onClick={() => setQuantity(line.key, line.quantity + 1)}
                    className="grid h-7 w-7 place-items-center rounded-lg border border-ink-200 text-ink-600 hover:bg-ink-50"
                    aria-label={`Add one ${line.name}`}
                  >
                    <Icon.Plus size={14} />
                  </button>
                </div>

                <span className="w-20 shrink-0 text-right text-[14px] font-bold text-ink-950">
                  {formatCurrency((line.unitPriceCents + line.modifiersCents) * line.quantity)}
                </span>
              </li>
            ))}
          </ul>
        </Modal>
      )}

      {checkingOut && (
        <CheckoutModal
          slug={slug}
          restaurant={restaurant}
          cart={cart}
          subtotalCents={subtotalCents}
          onClose={() => setCheckingOut(false)}
          onPlaced={(result) => {
            setCheckingOut(false);
            setCart([]);
            setPlaced(result);
          }}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function CustomizeModal({
  item,
  onClose,
  onAdd,
}: {
  item: PublicItem;
  onClose: () => void;
  onAdd: (line: Omit<CartLine, 'key'>) => void;
}) {
  const groups = item.modifierGroups.map((m) => m.modifierGroup);

  const [selected, setSelected] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(
      groups.map((group) => [group.id, group.modifiers.filter((m) => m.isDefault).map((m) => m.id)]),
    ),
  );
  const [notes, setNotes] = useState('');
  const [quantity, setQuantity] = useState(1);

  const chosen = useMemo(() => {
    const ids = Object.values(selected).flat();
    const all = groups.flatMap((g) => g.modifiers);
    const picked = ids
      .map((id) => all.find((m) => m.id === id))
      .filter((m): m is PublicModifier => Boolean(m));
    return {
      ids,
      names: picked.map((m) => m.name),
      cents: picked.reduce((sum, m) => sum + m.priceCents, 0),
    };
  }, [selected, groups]);

  const unmet = groups.filter(
    (group) => group.isRequired && (selected[group.id]?.length ?? 0) < Math.max(1, group.minSelections),
  );

  function toggle(group: PublicModifierGroup, modifierId: string) {
    setSelected((prev) => {
      const current = prev[group.id] ?? [];
      if (current.includes(modifierId)) {
        return { ...prev, [group.id]: current.filter((id) => id !== modifierId) };
      }
      // Single-select groups replace rather than accumulate.
      if (group.maxSelections <= 1) return { ...prev, [group.id]: [modifierId] };
      if (current.length >= group.maxSelections) return prev;
      return { ...prev, [group.id]: [...current, modifierId] };
    });
  }

  const lineTotal = (item.priceCents + chosen.cents) * quantity;

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={item.name}
      description={item.description ?? undefined}
      footer={
        <>
          <div className="mr-auto flex items-center gap-1.5">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="grid h-8 w-8 place-items-center rounded-lg border border-ink-200 text-ink-600 hover:bg-ink-50"
              aria-label="Decrease quantity"
            >
              <Icon.Minus size={15} />
            </button>
            <span className="w-8 text-center text-[14px] font-bold">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => Math.min(50, q + 1))}
              className="grid h-8 w-8 place-items-center rounded-lg border border-ink-200 text-ink-600 hover:bg-ink-50"
              aria-label="Increase quantity"
            >
              <Icon.Plus size={15} />
            </button>
          </div>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button
            disabled={unmet.length > 0}
            onClick={() =>
              onAdd({
                menuItemId: item.id,
                name: item.name,
                unitPriceCents: item.priceCents,
                quantity,
                modifierIds: chosen.ids,
                modifierNames: chosen.names,
                modifiersCents: chosen.cents,
                notes: notes.trim() || undefined,
              })
            }
          >
            Add · {formatCurrency(lineTotal)}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {groups.map((group) => {
          const current = selected[group.id] ?? [];
          const isSingle = group.maxSelections <= 1;

          return (
            <div key={group.id}>
              <div className="mb-2 flex items-center justify-between gap-2">
                <h3 className="text-[14px] font-bold text-ink-950">{group.name}</h3>
                {group.isRequired ? (
                  <Badge tone={current.length > 0 ? 'success' : 'flame'}>
                    {current.length > 0 ? 'Selected' : 'Required'}
                  </Badge>
                ) : (
                  <span className="text-[12px] text-ink-500">
                    Choose up to {group.maxSelections}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                {group.modifiers.map((modifier) => {
                  const isChecked = current.includes(modifier.id);
                  return (
                    <label
                      key={modifier.id}
                      className={cn(
                        'flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 transition-colors',
                        isChecked ? 'border-flame-500 bg-flame-50' : 'border-ink-200 hover:bg-ink-50',
                      )}
                    >
                      <span className="flex items-center gap-2.5">
                        <input
                          type={isSingle ? 'radio' : 'checkbox'}
                          name={group.id}
                          checked={isChecked}
                          onChange={() => toggle(group, modifier.id)}
                          className="h-4 w-4 accent-[var(--color-flame-500)]"
                        />
                        <span className="text-[14px] font-semibold text-ink-900">{modifier.name}</span>
                      </span>
                      {modifier.priceCents > 0 && (
                        <span className="text-[13px] font-bold text-ink-700">
                          +{formatCurrency(modifier.priceCents)}
                        </span>
                      )}
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}

        <Field label="Special instructions" hint="Allergies, preparation notes.">
          <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>

        {unmet.length > 0 && (
          <Alert tone="warning">
            Please choose an option for {unmet.map((g) => g.name).join(' and ')}.
          </Alert>
        )}
      </div>
    </Modal>
  );
}

function CheckoutModal({
  slug,
  restaurant,
  cart,
  subtotalCents,
  onClose,
  onPlaced,
}: {
  slug: string;
  restaurant: PublicRestaurant;
  cart: CartLine[];
  subtotalCents: number;
  onClose: () => void;
  onPlaced: (result: { orderNumber: number; totalCents: number; minutes: number }) => void;
}) {
  const [type, setType] = useState<'TAKEOUT' | 'DELIVERY' | 'CURBSIDE'>('TAKEOUT');
  const [form, setForm] = useState({ name: '', phone: '', email: '', address: '', notes: '' });
  const [tipPercent, setTipPercent] = useState(restaurant.tippingEnabled ? 15 : 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Tax depends on per-item rates, so ask the server rather than guessing —
  // otherwise the guest is quoted one number and charged another.
  const { data: quote } = useSWR<{ subtotalCents: number; taxCents: number; totalCents: number }>(
    ['storefront-quote', slug, cart.map((l) => `${l.menuItemId}x${l.quantity}:${l.modifierIds.join('+')}`).join('|')],
    () =>
      api.post<{ subtotalCents: number; taxCents: number; totalCents: number }>(
        `/storefront/${slug}/quote`,
        {
          items: cart.map((line) => ({
            menuItemId: line.menuItemId,
            quantity: line.quantity,
            modifierIds: line.modifierIds,
          })),
        },
        { anonymous: true },
      ),
    { revalidateOnFocus: false },
  );

  const deliveryFee = type === 'DELIVERY' ? restaurant.deliveryFeeCents : 0;
  const tipCents = Math.round((subtotalCents * tipPercent) / 100);
  const taxCents = quote?.taxCents ?? null;
  const pricingReady = quote !== undefined;
  // What the card will actually be charged.
  const chargeTotal = (quote?.totalCents ?? subtotalCents) + deliveryFee + tipCents;

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function submit() {
    setBusy(true);
    setError('');
    setFieldErrors({});

    try {
      const result = await api.post<{
        orderNumber: number;
        totalCents: number;
        amountChargedCents: number;
        estimatedReadyMinutes: number;
      }>(
        `/storefront/${slug}/orders`,
        {
          type,
          guestName: form.name.trim(),
          guestPhone: form.phone.trim(),
          guestEmail: form.email.trim() || null,
          deliveryAddress: type === 'DELIVERY' ? form.address.trim() : null,
          notes: form.notes.trim() || null,
          tipCents,
          payment: { method: 'CARD' },
          items: cart.map((line) => ({
            menuItemId: line.menuItemId,
            quantity: line.quantity,
            modifierIds: line.modifierIds,
            notes: line.notes ?? null,
          })),
        },
        { anonymous: true },
      );

      onPlaced({
        orderNumber: result.orderNumber,
        totalCents: result.amountChargedCents ?? result.totalCents,
        minutes: result.estimatedReadyMinutes,
      });
    } catch (caught) {
      if (caught instanceof ApiError) {
        setError(caught.message);
        setFieldErrors(caught.fieldErrors);
      } else {
        setError('Could not place the order. Please try again.');
      }
      setBusy(false);
    }
  }

  const ready = form.name.trim() && form.phone.trim().length >= 7 && (type !== 'DELIVERY' || form.address.trim());

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Checkout"
      description={`${restaurant.name} · ready in about ${restaurant.defaultPrepMinutes} minutes`}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Back</Button>
          <Button loading={busy} disabled={!ready || !pricingReady} onClick={submit}>
            {pricingReady ? `Place order · ${formatCurrency(chargeTotal)}` : 'Calculating total…'}
          </Button>
        </>
      }
    >
      {error && <Alert className="mb-4">{error}</Alert>}

      <div className="space-y-5">
        <div>
          <p className="mb-2 text-[13px] font-bold text-ink-900">How would you like it?</p>
          <div className="grid grid-cols-3 gap-2">
            {([
              ['TAKEOUT', 'Pickup', true],
              ['DELIVERY', 'Delivery', restaurant.deliveryEnabled],
              ['CURBSIDE', 'Curbside', restaurant.curbsideEnabled],
            ] as const).map(([value, label, enabled]) => (
              <button
                key={value}
                disabled={!enabled}
                onClick={() => setType(value)}
                className={cn(
                  'rounded-lg border px-3 py-2.5 text-[13px] font-bold transition-colors',
                  type === value
                    ? 'border-flame-500 bg-flame-50 text-flame-600'
                    : 'border-ink-200 text-ink-700 hover:bg-ink-50',
                  !enabled && 'cursor-not-allowed opacity-40',
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Your name" required error={fieldErrors.guestName}>
            <Input value={form.name} onChange={(e) => set('name', e.target.value)} autoFocus />
          </Field>
          <Field label="Phone" required error={fieldErrors.guestPhone} hint="For order updates.">
            <Input type="tel" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </Field>
        </div>

        <Field label="Email" hint="Optional — for the receipt." error={fieldErrors.guestEmail}>
          <Input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} />
        </Field>

        {type === 'DELIVERY' && (
          <Field label="Delivery address" required error={fieldErrors.deliveryAddress}>
            <Input value={form.address} onChange={(e) => set('address', e.target.value)} placeholder="210 Seaport Blvd, Apt 4" />
          </Field>
        )}

        <Field label="Order notes">
          <Textarea rows={2} value={form.notes} onChange={(e) => set('notes', e.target.value)} placeholder="Ring the bell, no utensils" />
        </Field>

        {restaurant.tippingEnabled && (
          <div>
            <p className="mb-2 text-[13px] font-bold text-ink-900">Add a tip</p>
            <div className="flex flex-wrap gap-2">
              {[0, 10, 15, 18, 20, 25].map((percent) => (
                <button
                  key={percent}
                  onClick={() => setTipPercent(percent)}
                  className={cn(
                    'rounded-lg border px-3.5 py-2 text-[13px] font-bold transition-colors',
                    tipPercent === percent
                      ? 'border-flame-500 bg-flame-50 text-flame-600'
                      : 'border-ink-200 text-ink-700 hover:bg-ink-50',
                  )}
                >
                  {percent === 0 ? 'None' : `${percent}%`}
                </button>
              ))}
            </div>
          </div>
        )}

        <dl className="space-y-1.5 rounded-lg bg-ink-50 p-3.5 text-[13px]">
          <div className="flex justify-between">
            <dt className="text-ink-600">Subtotal</dt>
            <dd className="font-semibold text-ink-900">{formatCurrency(subtotalCents)}</dd>
          </div>
          {deliveryFee > 0 && (
            <div className="flex justify-between">
              <dt className="text-ink-600">Delivery</dt>
              <dd className="font-semibold text-ink-900">{formatCurrency(deliveryFee)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-ink-600">Tax</dt>
            <dd className={taxCents === null ? 'text-ink-500' : 'font-semibold text-ink-900'}>
              {taxCents === null ? 'Calculating…' : formatCurrency(taxCents)}
            </dd>
          </div>
          {tipCents > 0 && (
            <div className="flex justify-between">
              <dt className="text-ink-600">Tip</dt>
              <dd className="font-semibold text-ink-900">{formatCurrency(tipCents)}</dd>
            </div>
          )}
          <div className="mt-2 flex justify-between border-t border-ink-200 pt-2 text-[15px] font-extrabold text-ink-950">
            <dt>Total</dt>
            <dd>{pricingReady ? formatCurrency(chargeTotal) : '—'}</dd>
          </div>
        </dl>

        {type === 'DELIVERY' && subtotalCents < restaurant.deliveryMinimumCents && (
          <Alert tone="warning">
            Delivery orders have a {formatCurrency(restaurant.deliveryMinimumCents)} minimum. Add{' '}
            {formatCurrency(restaurant.deliveryMinimumCents - subtotalCents)} more to continue.
          </Alert>
        )}
      </div>
    </Modal>
  );
}
