import Link from 'next/link';
import { Logo } from '@/components/marketing/Logo';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      {/* Form side */}
      <div className="flex flex-col px-5 py-8 sm:px-10">
        <Logo />
        <div className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">{children}</div>
        </div>
        <p className="text-center text-[12px] text-ink-400">
          © {new Date().getFullYear()} Toast ·{' '}
          <Link href="/privacy" className="hover:text-ink-600">Privacy</Link>
        </p>
      </div>

      {/* Brand side */}
      <aside className="relative hidden overflow-hidden bg-ink-950 lg:flex lg:flex-col lg:justify-center lg:px-14">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-flame-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-flame-500/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative max-w-md">
          <h2 className="text-[34px] leading-tight text-white">
            One platform for the whole restaurant
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-ink-400">
            Point of sale, online ordering, payments, payroll and reporting — sharing one menu, one guest list and
            one set of numbers.
          </p>

          <dl className="mt-10 grid grid-cols-2 gap-6">
            {[
              ['120k+', 'Locations'],
              ['$2.1B', 'Processed annually'],
              ['4 hrs', 'Saved weekly'],
              ['24/7', 'Support included'],
            ].map(([value, label]) => (
              <div key={label}>
                <dt className="text-[28px] font-extrabold leading-none text-flame-400">{value}</dt>
                <dd className="mt-1.5 text-[13px] text-ink-500">{label}</dd>
              </div>
            ))}
          </dl>

          <blockquote className="mt-12 border-l-2 border-flame-500 pl-5">
            <p className="text-[15px] leading-relaxed text-ink-300">
              “We closed out four hours of nightly paperwork down to about fifteen minutes.”
            </p>
            <footer className="mt-3 text-[13px] font-semibold text-ink-500">
              Marisol Cruz · Owner, Casa Verde
            </footer>
          </blockquote>
        </div>
      </aside>
    </div>
  );
}
