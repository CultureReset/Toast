'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Logo } from './Logo';
import { Button } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

const PRODUCTS = [
  { href: '/products/pos', title: 'Point of Sale', blurb: 'Terminals and handhelds built for the floor' },
  { href: '/products/online-ordering', title: 'Online Ordering', blurb: 'Commission-free direct ordering' },
  { href: '/products/payments', title: 'Payments', blurb: 'One flat rate, next-day deposits' },
  { href: '/products/payroll', title: 'Payroll & Team', blurb: 'Scheduling, time clock, payroll' },
  { href: '/products/marketing', title: 'Marketing & Loyalty', blurb: 'Email, SMS, gift cards, rewards' },
  { href: '/products/reporting', title: 'Reporting', blurb: 'Sales, labor and product mix' },
];

const SEGMENTS = [
  { href: '/restaurant-types/full-service', title: 'Full Service' },
  { href: '/restaurant-types/quick-service', title: 'Quick Service' },
  { href: '/restaurant-types/cafe-bakery', title: 'Cafés & Bakeries' },
  { href: '/restaurant-types/bar-nightclub', title: 'Bars & Nightclubs' },
  { href: '/restaurant-types/pizza', title: 'Pizzerias' },
  { href: '/restaurant-types/fine-dining', title: 'Fine Dining' },
];

export function SiteHeader() {
  const [open, setOpen] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ink-200 bg-white/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <div className="flex items-center gap-8">
          <Logo />

          <nav
            className="hidden items-center gap-1 lg:flex"
            onMouseLeave={() => setOpen(null)}
            aria-label="Main"
          >
            <MenuTrigger label="Products" isOpen={open === 'products'} onOpen={() => setOpen('products')}>
              <div className="grid w-[520px] grid-cols-2 gap-1 p-2">
                {PRODUCTS.map((product) => (
                  <Link
                    key={product.href}
                    href={product.href}
                    className="rounded-lg px-3 py-2.5 transition-colors hover:bg-ink-50"
                  >
                    <span className="block text-sm font-bold text-ink-950">{product.title}</span>
                    <span className="mt-0.5 block text-[12px] text-ink-500">{product.blurb}</span>
                  </Link>
                ))}
              </div>
            </MenuTrigger>

            <MenuTrigger label="Restaurant types" isOpen={open === 'types'} onOpen={() => setOpen('types')}>
              <div className="grid w-[300px] gap-0.5 p-2">
                {SEGMENTS.map((segment) => (
                  <Link
                    key={segment.href}
                    href={segment.href}
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-ink-800 transition-colors hover:bg-ink-50 hover:text-ink-950"
                  >
                    {segment.title}
                  </Link>
                ))}
              </div>
            </MenuTrigger>

            <TopLink href="/pricing">Pricing</TopLink>
            <TopLink href="/why-toast">Why Toast</TopLink>
            <TopLink href="/resources">Resources</TopLink>
          </nav>
        </div>

        <div className="hidden items-center gap-2 lg:flex">
          <Link
            href="/login"
            className="px-3 py-2 text-sm font-semibold text-ink-800 transition-colors hover:text-ink-950"
          >
            Log in
          </Link>
          <Link href="/demo">
            <Button size="md">Get a demo</Button>
          </Link>
        </div>

        <button
          className="rounded-lg p-2 text-ink-800 lg:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <Icon.X size={22} /> : <Icon.Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-ink-200 bg-white lg:hidden">
          <div className="container-page space-y-4 py-5">
            <MobileGroup title="Products" links={PRODUCTS.map((p) => ({ href: p.href, title: p.title }))} />
            <MobileGroup title="Restaurant types" links={SEGMENTS} />
            <div className="grid gap-1">
              {[
                { href: '/pricing', title: 'Pricing' },
                { href: '/why-toast', title: 'Why Toast' },
                { href: '/resources', title: 'Resources' },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="py-2 text-sm font-bold text-ink-950"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.title}
                </Link>
              ))}
            </div>
            <div className="flex gap-2 pt-2">
              <Link href="/login" className="flex-1">
                <Button variant="outline" className="w-full">
                  Log in
                </Button>
              </Link>
              <Link href="/demo" className="flex-1">
                <Button className="w-full">Get a demo</Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function TopLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="rounded-lg px-3 py-2 text-sm font-semibold text-ink-700 transition-colors hover:bg-ink-50 hover:text-ink-950"
    >
      {children}
    </Link>
  );
}

function MenuTrigger({
  label,
  isOpen,
  onOpen,
  children,
}: {
  label: string;
  isOpen: boolean;
  onOpen: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="relative" onMouseEnter={onOpen}>
      <button
        className={cn(
          'flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
          isOpen ? 'bg-ink-50 text-ink-950' : 'text-ink-700 hover:text-ink-950',
        )}
        aria-expanded={isOpen}
      >
        {label}
        <Icon.ChevronDown size={15} className={cn('transition-transform', isOpen && 'rotate-180')} />
      </button>
      {isOpen && (
        <div className="absolute left-0 top-full pt-2">
          <div className="animate-fade-up rounded-xl border border-ink-200 bg-white shadow-xl">{children}</div>
        </div>
      )}
    </div>
  );
}

function MobileGroup({ title, links }: { title: string; links: { href: string; title: string }[] }) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-ink-400">{title}</p>
      <div className="grid gap-0.5">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="py-1.5 text-sm font-semibold text-ink-800">
            {link.title}
          </Link>
        ))}
      </div>
    </div>
  );
}
