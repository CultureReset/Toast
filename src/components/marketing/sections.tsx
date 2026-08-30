import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-flame-100 px-3 py-1 text-[12px] font-bold uppercase tracking-wide text-flame-600',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: 'center' | 'left';
  className?: string;
}) {
  return (
    <div
      className={cn(
        'max-w-2xl',
        align === 'center' ? 'mx-auto text-center' : 'text-left',
        className,
      )}
    >
      {eyebrow && <Eyebrow className="mb-3">{eyebrow}</Eyebrow>}
      <h2 className="text-3xl leading-tight sm:text-[40px]">{title}</h2>
      {description && <p className="mt-4 text-[17px] leading-relaxed text-ink-600">{description}</p>}
    </div>
  );
}

export function FeatureCard({
  icon,
  title,
  children,
  href,
}: {
  icon: ReactNode;
  title: string;
  children: ReactNode;
  href?: string;
}) {
  const body = (
    <div className="group h-full rounded-2xl border border-ink-200 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-ink-300 hover:shadow-lg">
      <span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-flame-50 text-flame-600">
        {icon}
      </span>
      <h3 className="text-[17px]">{title}</h3>
      <p className="mt-2 text-[14px] leading-relaxed text-ink-600">{children}</p>
      {href && (
        <span className="mt-4 inline-flex items-center gap-1 text-[13px] font-bold text-flame-600">
          Learn more
          <Icon.ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
        </span>
      )}
    </div>
  );

  return href ? (
    <Link href={href} className="block h-full">
      {body}
    </Link>
  ) : (
    body
  );
}

export function StatBlock({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <p className="text-[38px] font-extrabold leading-none tracking-tight text-flame-500">{value}</p>
      <p className="mt-2 text-[13px] font-medium text-ink-500">{label}</p>
    </div>
  );
}

export function Quote({
  quote,
  name,
  role,
  restaurant,
}: {
  quote: string;
  name: string;
  role: string;
  restaurant: string;
}) {
  return (
    <figure className="flex h-full flex-col rounded-2xl border border-ink-200 bg-white p-6">
      <div className="mb-4 flex gap-0.5 text-flame-500" aria-label="5 out of 5">
        {Array.from({ length: 5 }).map((_, i) => (
          <svg key={i} width="15" height="15" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M10 1.5l2.6 5.3 5.9.9-4.2 4.1 1 5.8-5.3-2.8-5.3 2.8 1-5.8L1.5 7.7l5.9-.9L10 1.5z" />
          </svg>
        ))}
      </div>
      <blockquote className="flex-1 text-[15px] leading-relaxed text-ink-700">“{quote}”</blockquote>
      <figcaption className="mt-5 border-t border-ink-100 pt-4">
        <p className="text-sm font-bold text-ink-950">{name}</p>
        <p className="text-[13px] text-ink-500">
          {role} · {restaurant}
        </p>
      </figcaption>
    </figure>
  );
}

export function CheckList({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn('space-y-3', className)}>
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sage-100 text-sage-600">
            <Icon.Check size={13} strokeWidth={2.6} />
          </span>
          <span className="text-[15px] leading-relaxed text-ink-700">{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function CallToAction({
  title = 'Ready to see it on your floor?',
  description = 'Walk through the platform with a specialist who knows restaurants. No pressure, no scripts.',
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="bg-ink-950 py-20 text-white">
      <div className="container-page text-center">
        <h2 className="mx-auto max-w-2xl text-3xl text-white sm:text-[40px]">{title}</h2>
        <p className="mx-auto mt-4 max-w-xl text-[17px] leading-relaxed text-ink-300">{description}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/demo">
            <Button size="lg" className="w-full sm:w-auto">
              Get a demo
            </Button>
          </Link>
          <Link href="/signup">
            <Button
              size="lg"
              variant="outline"
              className="w-full border-ink-700 bg-transparent text-white hover:bg-ink-900 hover:text-white sm:w-auto"
            >
              Start free
            </Button>
          </Link>
        </div>
        <p className="mt-5 text-[13px] text-ink-500">No long-term contract required · Setup in days, not months</p>
      </div>
    </section>
  );
}

/** Stylised dashboard preview — pure CSS, no screenshot dependency. */
export function DashboardPreview() {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink-200 bg-white shadow-2xl">
      <div className="flex items-center gap-2 border-b border-ink-200 bg-ink-50 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-ink-300" />
        <span className="h-2.5 w-2.5 rounded-full bg-ink-300" />
        <span className="h-2.5 w-2.5 rounded-full bg-ink-300" />
        <span className="ml-3 rounded-md bg-white px-2.5 py-1 text-[11px] font-medium text-ink-500">
          app.toast.com/dashboard
        </span>
      </div>

      <div className="grid grid-cols-[180px_1fr] max-sm:grid-cols-1">
        <aside className="border-r border-ink-200 bg-ink-950 p-3 max-sm:hidden">
          {['Overview', 'Orders', 'Menus', 'Team', 'Reports', 'Payments'].map((label, i) => (
            <div
              key={label}
              className={cn(
                'mb-1 rounded-lg px-3 py-2 text-[12px] font-semibold',
                i === 0 ? 'bg-flame-500 text-white' : 'text-ink-400',
              )}
            >
              {label}
            </div>
          ))}
        </aside>

        <div className="p-5">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Net sales', value: '$62,451', delta: '+12.4%' },
              { label: 'Orders', value: '951', delta: '+6.1%' },
              { label: 'Avg check', value: '$71.13', delta: '+2.8%' },
            ].map((tile) => (
              <div key={tile.label} className="rounded-xl border border-ink-200 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-ink-400">{tile.label}</p>
                <p className="mt-1 text-lg font-extrabold text-ink-950">{tile.value}</p>
                <p className="text-[11px] font-bold text-sage-600">{tile.delta}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 rounded-xl border border-ink-200 p-4">
            <p className="mb-3 text-[11px] font-bold uppercase tracking-wide text-ink-400">Sales this week</p>
            <div className="flex h-28 items-end gap-1.5">
              {[42, 58, 47, 71, 64, 96, 88].map((height, i) => (
                <div
                  key={i}
                  className={cn('flex-1 rounded-t', i === 5 ? 'bg-flame-500' : 'bg-flame-300')}
                  style={{ height: `${height}%` }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
