import Link from 'next/link';
import { Button } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import {
  CallToAction,
  CheckList,
  DashboardPreview,
  Eyebrow,
  FeatureCard,
  Quote,
  SectionHeading,
  StatBlock,
} from '@/components/marketing/sections';

const PRODUCTS = [
  {
    icon: <Icon.Device size={22} />,
    title: 'Point of Sale',
    href: '/products/pos',
    blurb: 'Terminals and handhelds that keep working when the internet does not. Fire courses, split checks, and settle a table without leaving it.',
  },
  {
    icon: <Icon.Cart size={22} />,
    title: 'Online Ordering',
    href: '/products/online-ordering',
    blurb: 'Your own ordering page, straight into the kitchen. No marketplace commission, and every guest becomes a contact you own.',
  },
  {
    icon: <Icon.Card size={22} />,
    title: 'Payments',
    href: '/products/payments',
    blurb: 'One flat rate on every card. Next-business-day deposits, tips reconciled automatically, chargebacks handled for you.',
  },
  {
    icon: <Icon.Users size={22} />,
    title: 'Payroll & Team',
    href: '/products/payroll',
    blurb: 'Time clock on the terminal flows into scheduling, tip pooling and payroll. Labor cost updates as the shift runs.',
  },
  {
    icon: <Icon.Megaphone size={22} />,
    title: 'Marketing & Loyalty',
    href: '/products/marketing',
    blurb: 'Email and SMS campaigns built from real order history. Gift cards and points that work at the terminal and online.',
  },
  {
    icon: <Icon.Chart size={22} />,
    title: 'Reporting',
    href: '/products/reporting',
    blurb: 'Sales, labor and product mix on one screen — by location, by daypart, by server. Answers before the question gets old.',
  },
];

const SEGMENTS = [
  { href: '/restaurant-types/full-service', title: 'Full Service', copy: 'Coursing, table management, split checks' },
  { href: '/restaurant-types/quick-service', title: 'Quick Service', copy: 'Fast tickets, kiosks, drive-thru' },
  { href: '/restaurant-types/cafe-bakery', title: 'Cafés & Bakeries', copy: 'Grab-and-go, retail, pre-orders' },
  { href: '/restaurant-types/bar-nightclub', title: 'Bars & Nightclubs', copy: 'Tabs, pre-auth, fast rounds' },
  { href: '/restaurant-types/pizza', title: 'Pizzerias', copy: 'Half-and-half, delivery dispatch' },
  { href: '/restaurant-types/fine-dining', title: 'Fine Dining', copy: 'Coursing, reservations, seat-level detail' },
];

export default function HomePage() {
  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden border-b border-ink-200 bg-gradient-to-b from-flame-50 to-white">
        <div className="container-page grid gap-12 py-16 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <Eyebrow>Built for restaurants only</Eyebrow>
            <h1 className="mt-4 text-[42px] leading-[1.06] tracking-tight sm:text-[56px]">
              The platform your whole restaurant runs on
            </h1>
            <p className="mt-5 max-w-xl text-[18px] leading-relaxed text-ink-600">
              Point of sale, online ordering, payments, payroll and reporting — one system, one login, one set of
              numbers that finally agree with each other.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/demo">
                <Button size="lg" className="w-full sm:w-auto">
                  Get a demo
                </Button>
              </Link>
              <Link href="/signup">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">
                  Start free
                </Button>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[13px] font-medium text-ink-600">
              {['No long-term contract', 'Live in days', 'Free 24/7 support'].map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <Icon.Check size={15} className="text-sage-500" strokeWidth={2.6} />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="lg:pl-4">
            <DashboardPreview />
          </div>
        </div>
      </section>

      {/* ---------------- Stats ---------------- */}
      <section className="border-b border-ink-200 py-14">
        <div className="container-page grid grid-cols-2 gap-8 lg:grid-cols-4">
          <StatBlock value="120k+" label="Restaurant locations" />
          <StatBlock value="$2.1B" label="Processed annually" />
          <StatBlock value="6%" label="Average lift in check size" />
          <StatBlock value="24/7" label="Support, included" />
        </div>
      </section>

      {/* ---------------- Products ---------------- */}
      <section className="py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="One platform"
            title="Everything the restaurant needs, in one place"
            description="Each piece works on its own. Together they share one menu, one guest list and one set of numbers — so nothing has to be reconciled by hand at close."
          />
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {PRODUCTS.map((product) => (
              <FeatureCard key={product.title} icon={product.icon} title={product.title} href={product.href}>
                {product.blurb}
              </FeatureCard>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Split feature ---------------- */}
      <section className="border-y border-ink-200 bg-ink-50 py-20">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              align="left"
              eyebrow="Built for the floor"
              title="Hardware that survives a Saturday night"
              description="Spill-proof, drop-tested terminals and handhelds with all-day battery. When the internet drops, orders keep firing and cards keep processing — everything syncs the moment you are back."
            />
            <CheckList
              className="mt-8"
              items={[
                'Offline mode keeps taking orders and cards',
                'Handhelds fire straight to the kitchen from the table',
                'Kitchen display replaces the printer — or runs alongside it',
                'Self-order kiosks that upsell without an extra headcount',
              ]}
            />
            <Link href="/products/pos" className="mt-8 inline-block">
              <Button variant="secondary">Explore hardware</Button>
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { name: 'Terminal', spec: '14" countertop', icon: <Icon.Device size={26} /> },
              { name: 'Handheld', spec: 'All-day battery', icon: <Icon.Phone size={26} /> },
              { name: 'Kitchen Display', spec: 'Bump-bar ready', icon: <Icon.Grid size={26} /> },
              { name: 'Kiosk', spec: 'Self-order, 22"', icon: <Icon.Store size={26} /> },
            ].map((device) => (
              <div key={device.name} className="rounded-2xl border border-ink-200 bg-white p-6">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-ink-950 text-white">
                  {device.icon}
                </span>
                <h3 className="mt-4 text-[16px]">{device.name}</h3>
                <p className="mt-1 text-[13px] text-ink-500">{device.spec}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Segments ---------------- */}
      <section className="py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="However you serve"
            title="Configured for your kind of restaurant"
            description="Menus, floor plans and workflows arrive already shaped for how your room actually runs."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SEGMENTS.map((segment) => (
              <Link
                key={segment.href}
                href={segment.href}
                className="group flex items-center justify-between gap-4 rounded-xl border border-ink-200 bg-white px-5 py-4 transition-colors hover:border-flame-300 hover:bg-flame-50"
              >
                <span>
                  <span className="block text-[15px] font-bold text-ink-950">{segment.title}</span>
                  <span className="mt-0.5 block text-[13px] text-ink-500">{segment.copy}</span>
                </span>
                <Icon.ArrowRight
                  size={18}
                  className="shrink-0 text-ink-400 transition-transform group-hover:translate-x-1 group-hover:text-flame-600"
                />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Testimonials ---------------- */}
      <section className="border-y border-ink-200 bg-ink-50 py-20">
        <div className="container-page">
          <SectionHeading eyebrow="From the floor" title="What operators say" />
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            <Quote
              quote="We closed out four hours of nightly paperwork down to about fifteen minutes. The labor number is right there next to sales, so I stopped guessing on scheduling."
              name="Marisol Cruz"
              role="Owner"
              restaurant="Casa Verde"
            />
            <Quote
              quote="Handhelds cut a full turn off our Saturday. Servers stopped walking to the terminal and started actually working the room."
              name="Devin Park"
              role="General Manager"
              restaurant="The Larder"
            />
            <Quote
              quote="Online ordering paid for the whole system in two months. We kept the commission and, more importantly, we kept the guest list."
              name="Aisha Bello"
              role="Co-founder"
              restaurant="Nine Yards Pizza"
            />
          </div>
        </div>
      </section>

      {/* ---------------- Pricing teaser ---------------- */}
      <section className="py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Pricing"
            title="Straightforward, and it scales down"
            description="Start on a single terminal and add what you need. No forced bundles, no surprise line items."
          />
          <div className="mx-auto mt-12 grid max-w-4xl gap-5 md:grid-cols-3">
            {[
              { name: 'Starter', price: '$0', note: 'Software for one terminal', highlight: false },
              { name: 'Growth', price: '$69', note: 'Per terminal / month', highlight: true },
              { name: 'Enterprise', price: 'Custom', note: 'Multi-location', highlight: false },
            ].map((tier) => (
              <div
                key={tier.name}
                className={`rounded-2xl border p-6 text-center ${
                  tier.highlight ? 'border-flame-500 bg-flame-50 shadow-lg' : 'border-ink-200 bg-white'
                }`}
              >
                <p className="text-[13px] font-bold uppercase tracking-wide text-ink-500">{tier.name}</p>
                <p className="mt-3 text-4xl font-extrabold tracking-tight text-ink-950">{tier.price}</p>
                <p className="mt-1.5 text-[13px] text-ink-500">{tier.note}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            <Link href="/pricing">
              <Button variant="outline" size="lg">
                See full pricing
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
