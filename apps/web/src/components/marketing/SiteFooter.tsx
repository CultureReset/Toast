import Link from 'next/link';
import { Logo } from './Logo';

const COLUMNS = [
  {
    title: 'Products',
    links: [
      { href: '/products/pos', label: 'Point of Sale' },
      { href: '/products/online-ordering', label: 'Online Ordering' },
      { href: '/products/payments', label: 'Payments' },
      { href: '/products/payroll', label: 'Payroll & Team' },
      { href: '/products/marketing', label: 'Marketing & Loyalty' },
      { href: '/products/reporting', label: 'Reporting' },
    ],
  },
  {
    title: 'Restaurant types',
    links: [
      { href: '/restaurant-types/full-service', label: 'Full Service' },
      { href: '/restaurant-types/quick-service', label: 'Quick Service' },
      { href: '/restaurant-types/cafe-bakery', label: 'Cafés & Bakeries' },
      { href: '/restaurant-types/bar-nightclub', label: 'Bars & Nightclubs' },
      { href: '/restaurant-types/pizza', label: 'Pizzerias' },
      { href: '/restaurant-types/fine-dining', label: 'Fine Dining' },
    ],
  },
  {
    title: 'Company',
    links: [
      { href: '/why-toast', label: 'Why Toast' },
      { href: '/pricing', label: 'Pricing' },
      { href: '/resources', label: 'Resources' },
      { href: '/demo', label: 'Get a demo' },
    ],
  },
  {
    title: 'Account',
    links: [
      { href: '/login', label: 'Log in' },
      { href: '/signup', label: 'Start free' },
      { href: '/dashboard', label: 'Dashboard' },
      { href: '/forgot-password', label: 'Reset password' },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-ink-200 bg-ink-950 text-ink-300">
      <div className="container-page py-14">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div className="max-w-xs">
            <Logo variant="light" />
            <p className="mt-4 text-[13px] leading-relaxed text-ink-400">
              The all-in-one platform restaurants run on — point of sale, ordering, payments, team and
              analytics in one place.
            </p>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-[12px] font-bold uppercase tracking-wide text-white">{column.title}</h3>
              <ul className="mt-3.5 space-y-2">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[13px] text-ink-400 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ink-800 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] text-ink-500">
            © {new Date().getFullYear()} Toast. Built by CultureReset.
          </p>
          <div className="flex gap-5 text-[12px] text-ink-500">
            <Link href="/privacy" className="hover:text-white">Privacy</Link>
            <Link href="/terms" className="hover:text-white">Terms</Link>
            <Link href="/demo" className="hover:text-white">Contact sales</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
