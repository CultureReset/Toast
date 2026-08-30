import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { CallToAction, SectionHeading } from '@/components/marketing/sections';

export const metadata: Metadata = {
  title: 'Pricing',
  description: 'Simple, transparent pricing for restaurants of any size. Start free and add what you need.',
};

const TIERS = [
  {
    name: 'Starter',
    price: '$0',
    cadence: 'per month',
    blurb: 'One terminal, everything you need to take orders and get paid.',
    cta: 'Start free',
    href: '/signup',
    highlight: false,
    features: [
      'Point of sale on one terminal',
      'Unlimited menu items and modifiers',
      'Online ordering page',
      'Basic sales reporting',
      'Email support',
    ],
  },
  {
    name: 'Growth',
    price: '$69',
    cadence: 'per terminal / month',
    blurb: 'For restaurants running a full floor with a team behind it.',
    cta: 'Get a demo',
    href: '/demo',
    highlight: true,
    features: [
      'Everything in Starter',
      'Handhelds and kitchen display',
      'Table management and coursing',
      'Payroll, scheduling and tip pooling',
      'Marketing, loyalty and gift cards',
      'Full reporting suite',
      '24/7 phone support',
    ],
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    cadence: 'multi-location',
    blurb: 'Groups running several locations under one roof.',
    cta: 'Talk to sales',
    href: '/demo',
    highlight: false,
    features: [
      'Everything in Growth',
      'Cross-location menus and reporting',
      'Enterprise roles and permissions',
      'API access and custom integrations',
      'Dedicated account team',
      'Custom onboarding and training',
    ],
  },
];

const FAQ = [
  {
    q: 'Is there a long-term contract?',
    a: 'No. Software plans are month to month. Hardware can be bought outright or financed, and you keep it either way.',
  },
  {
    q: 'What does card processing cost?',
    a: 'A flat rate on every card, quoted up front for your volume and average check — no interchange tiers to decode after the fact.',
  },
  {
    q: 'How long does setup take?',
    a: 'Most single locations are live within a week. We build your menu from whatever you have — a PDF, a spreadsheet, a photo of the printed menu.',
  },
  {
    q: 'Do I have to use your hardware?',
    a: 'The terminals and handhelds are built for this software, so they are the smoothest path. But the platform runs in any modern browser if you would rather start with what you have.',
  },
  {
    q: 'What happens if the internet goes down?',
    a: 'Terminals keep taking orders and card payments in offline mode, and everything syncs the moment the connection returns.',
  },
  {
    q: 'Can I cancel?',
    a: 'Yes, with thirty days notice. You can export your menu, guest list and order history on the way out.',
  },
];

export default function PricingPage() {
  return (
    <>
      <section className="border-b border-ink-200 bg-gradient-to-b from-flame-50 to-white py-16">
        <div className="container-page">
          <SectionHeading
            eyebrow="Pricing"
            title="Priced so a single location can start today"
            description="Start free on one terminal. Add locations, hardware and modules when the business asks for them — not before."
          />
        </div>
      </section>

      <section className="py-16">
        <div className="container-page grid gap-6 lg:grid-cols-3">
          {TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`relative flex flex-col rounded-2xl border p-7 ${
                tier.highlight ? 'border-flame-500 shadow-xl' : 'border-ink-200'
              }`}
            >
              {tier.highlight && (
                <span className="absolute -top-3 left-7 rounded-full bg-flame-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                  Most popular
                </span>
              )}
              <h3 className="text-[15px] font-bold uppercase tracking-wide text-ink-500">{tier.name}</h3>
              <div className="mt-4 flex items-baseline gap-1.5">
                <span className="text-[42px] font-extrabold leading-none tracking-tight text-ink-950">
                  {tier.price}
                </span>
                <span className="text-[13px] text-ink-500">{tier.cadence}</span>
              </div>
              <p className="mt-3 text-[14px] leading-relaxed text-ink-600">{tier.blurb}</p>

              <ul className="mt-6 flex-1 space-y-2.5">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2.5 text-[14px] text-ink-700">
                    <Icon.Check size={16} className="mt-0.5 shrink-0 text-sage-500" strokeWidth={2.6} />
                    {feature}
                  </li>
                ))}
              </ul>

              <Link href={tier.href} className="mt-7">
                <Button variant={tier.highlight ? 'primary' : 'outline'} size="lg" className="w-full">
                  {tier.cta}
                </Button>
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-ink-200 bg-ink-50 py-16">
        <div className="container-page">
          <SectionHeading title="Questions worth asking" align="center" />
          <div className="mx-auto mt-10 grid max-w-4xl gap-4 md:grid-cols-2">
            {FAQ.map((item) => (
              <div key={item.q} className="rounded-xl border border-ink-200 bg-white p-5">
                <h3 className="text-[15px]">{item.q}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-600">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CallToAction title="Not sure which plan fits?" description="Tell us about your restaurant and we will point you at the smallest thing that works." />
    </>
  );
}
