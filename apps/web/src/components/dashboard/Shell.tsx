'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Logo } from '@/components/marketing/Logo';
import { Avatar, Badge, Spinner } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { useSession } from '@/lib/session';
import { cn } from '@/lib/utils';
import type { Role } from '@/lib/types';

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
  /** Minimum role required — items above the caller's rank are hidden. */
  minRole?: Role;
}

const NAV: { section: string; items: NavItem[] }[] = [
  {
    section: 'Operate',
    items: [
      { href: '/dashboard', label: 'Overview', icon: <Icon.Home size={18} /> },
      { href: '/dashboard/orders', label: 'Orders', icon: <Icon.Receipt size={18} /> },
      { href: '/dashboard/kitchen', label: 'Kitchen', icon: <Icon.Fire size={18} /> },
      { href: '/dashboard/floor', label: 'Floor plan', icon: <Icon.Grid size={18} /> },
    ],
  },
  {
    section: 'Manage',
    items: [
      { href: '/dashboard/menus', label: 'Menus', icon: <Icon.Book size={18} /> },
      { href: '/dashboard/team', label: 'Team', icon: <Icon.Users size={18} /> },
      { href: '/dashboard/customers', label: 'Guests', icon: <Icon.User size={18} /> },
      { href: '/dashboard/inventory', label: 'Inventory', icon: <Icon.Box size={18} /> },
    ],
  },
  {
    section: 'Grow',
    items: [
      { href: '/dashboard/reports', label: 'Reports', icon: <Icon.Chart size={18} /> },
      { href: '/dashboard/payments', label: 'Payments', icon: <Icon.Card size={18} /> },
      { href: '/dashboard/marketing', label: 'Marketing', icon: <Icon.Megaphone size={18} />, minRole: 'MANAGER' },
    ],
  },
  {
    section: 'Configure',
    items: [
      { href: '/dashboard/devices', label: 'Devices', icon: <Icon.Device size={18} /> },
      { href: '/dashboard/settings', label: 'Settings', icon: <Icon.Settings size={18} /> },
    ],
  },
];

const RANK: Record<Role, number> = {
  OWNER: 0, ADMIN: 1, MANAGER: 2, SERVER: 3, BARTENDER: 3, CASHIER: 3, KITCHEN: 4, READ_ONLY: 5,
};

/**
 * The four destinations that earn a permanent slot within thumb reach on a
 * phone. Everything else lives behind "More", which opens the full drawer.
 */
const TABS: NavItem[] = [
  { href: '/dashboard', label: 'Home', icon: <Icon.Home size={21} /> },
  { href: '/dashboard/orders', label: 'Orders', icon: <Icon.Receipt size={21} /> },
  { href: '/dashboard/kitchen', label: 'Kitchen', icon: <Icon.Fire size={21} /> },
  { href: '/dashboard/menus', label: 'Menus', icon: <Icon.Book size={21} /> },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, restaurant, role, loading, logout, switchRestaurant } = useSession();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  // Send unauthenticated visitors to sign-in, remembering where they were headed.
  useEffect(() => {
    if (!loading && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [loading, user, router, pathname]);

  // Close the mobile drawer on navigation.
  useEffect(() => {
    setSidebarOpen(false);
    setMenuOpen(false);
    setSwitcherOpen(false);
  }, [pathname]);

  if (loading || !user) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Spinner className="h-7 w-7 text-flame-500" />
      </div>
    );
  }

  const visible = NAV.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => !item.minRole || (role ? RANK[role] <= RANK[item.minRole] : false),
    ),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="min-h-screen bg-ink-50">
      {/* ---- Sidebar ---- */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-ink-950 transition-transform lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-4">
          <Logo variant="light" href="/dashboard" />
          <button
            className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-900 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close navigation"
          >
            <Icon.X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-6 scrollbar-thin" aria-label="Dashboard">
          {visible.map((group) => (
            <div key={group.section}>
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-ink-600">
                {group.section}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active =
                    item.href === '/dashboard'
                      ? pathname === '/dashboard'
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        'flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold transition-colors',
                        active
                          ? 'bg-flame-500 text-white'
                          : 'text-ink-400 hover:bg-ink-900 hover:text-white',
                      )}
                    >
                      {item.icon}
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {restaurant && (
          <div className="border-t border-ink-800 p-3">
            <Link
              href={`/order/${restaurant.slug}`}
              target="_blank"
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-[12px] font-semibold text-ink-400 transition-colors hover:bg-ink-900 hover:text-white"
            >
              <Icon.Store size={16} />
              View ordering page
            </Link>
          </div>
        )}
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-ink-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* ---- Main ---- */}
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-ink-200 bg-white px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            {/* Location switcher */}
            <div className="relative">
              <button
                onClick={() => setSwitcherOpen((v) => !v)}
                className="flex max-w-[240px] items-center gap-2 rounded-lg border border-ink-200 px-3 py-1.5 transition-colors hover:bg-ink-50"
                aria-expanded={switcherOpen}
              >
                <Icon.Store size={16} className="shrink-0 text-ink-500" />
                <span className="truncate text-[13px] font-bold text-ink-900">
                  {restaurant?.name ?? 'No location'}
                </span>
                <Icon.ChevronDown size={15} className="shrink-0 text-ink-400" />
              </button>

              {switcherOpen && user.restaurants.length > 0 && (
                <div className="absolute left-0 top-full z-30 mt-1.5 w-72 animate-fade-up rounded-xl border border-ink-200 bg-white p-1.5 shadow-xl">
                  <p className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-widest text-ink-400">
                    Locations
                  </p>
                  {user.restaurants.map((option) => (
                    <button
                      key={option.id}
                      onClick={() => {
                        if (option.id !== restaurant?.id) switchRestaurant(option.id);
                        setSwitcherOpen(false);
                      }}
                      className={cn(
                        'flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-ink-50',
                        option.id === restaurant?.id && 'bg-flame-50',
                      )}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-[13px] font-bold text-ink-900">
                          {option.name}
                        </span>
                        <span className="block truncate text-[11px] text-ink-500">
                          {[option.city, option.state].filter(Boolean).join(', ') || option.slug}
                        </span>
                      </span>
                      {option.id === restaurant?.id ? (
                        <Icon.Check size={16} className="shrink-0 text-flame-600" strokeWidth={2.6} />
                      ) : (
                        <Badge tone="neutral">{option.role?.toLowerCase()}</Badge>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {role && (
              <Badge tone="flame" className="hidden sm:inline-flex">
                {role.replace('_', ' ')}
              </Badge>
            )}

            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-ink-100"
                aria-label="Account menu"
                aria-expanded={menuOpen}
              >
                <Avatar name={`${user.firstName} ${user.lastName}`} src={user.avatarUrl} size={32} />
                <Icon.ChevronDown size={15} className="text-ink-400" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full z-30 mt-1.5 w-60 animate-fade-up rounded-xl border border-ink-200 bg-white p-1.5 shadow-xl">
                  <div className="border-b border-ink-100 px-3 py-2.5">
                    <p className="truncate text-[13px] font-bold text-ink-950">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="truncate text-[12px] text-ink-500">{user.email}</p>
                  </div>
                  <Link
                    href="/dashboard/settings?tab=profile"
                    className="mt-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-ink-700 hover:bg-ink-50"
                  >
                    <Icon.User size={16} />
                    Your profile
                  </Link>
                  <Link
                    href="/dashboard/settings"
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-ink-700 hover:bg-ink-50"
                  >
                    <Icon.Settings size={16} />
                    Settings
                  </Link>
                  <button
                    onClick={() => void logout()}
                    className="mt-0.5 flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-semibold text-danger-600 hover:bg-danger-100"
                  >
                    <Icon.Logout size={16} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="p-4 pb-24 sm:p-6 lg:pb-6">{children}</main>
      </div>

      {/* Bottom tab bar — phones only. A left rail is a desktop idiom. */}
      <nav
        className="safe-bottom fixed inset-x-0 bottom-0 z-30 flex border-t border-ink-200 bg-white pt-1 lg:hidden"
        aria-label="Primary"
      >
        {TABS.map((tab) => {
          const active =
            tab.href === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(tab.href);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[10px] font-bold transition-colors',
                active ? 'text-flame-600' : 'text-ink-500',
              )}
            >
              {tab.icon}
              {tab.label}
            </Link>
          );
        })}
        <button
          onClick={() => setSidebarOpen(true)}
          aria-expanded={sidebarOpen}
          className={cn(
            'flex flex-1 flex-col items-center gap-0.5 py-1.5 text-[10px] font-bold transition-colors',
            sidebarOpen ? 'text-flame-600' : 'text-ink-500',
          )}
        >
          <Icon.Grid size={21} />
          More
        </button>
      </nav>
    </div>
  );
}

/** Page title row used at the top of every dashboard screen. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-[22px] leading-tight sm:text-[24px]">{title}</h1>
        {description && <p className="mt-1 text-[13.5px] text-ink-500 sm:text-[14px]">{description}</p>}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
