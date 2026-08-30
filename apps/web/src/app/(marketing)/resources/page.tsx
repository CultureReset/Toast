import type { Metadata } from 'next';
import Link from 'next/link';
import { Icon } from '@/components/ui/icons';
import { CallToAction, SectionHeading } from '@/components/marketing/sections';

export const metadata: Metadata = {
  title: 'Resources',
  description: 'Guides, benchmarks and templates for running a restaurant on tighter margins.',
};

const GUIDES = [
  {
    category: 'Operations',
    title: 'The 30-minute close-out',
    blurb: 'A close-out checklist that actually fits in the last half hour of a shift, and what to automate first.',
    read: '8 min',
  },
  {
    category: 'Menu',
    title: 'Menu engineering without a consultant',
    blurb: 'Sort your items into stars, plowhorses, puzzles and dogs using the product mix report you already have.',
    read: '12 min',
  },
  {
    category: 'Labor',
    title: 'Getting labor under 30%',
    blurb: 'Where the hours actually go, and the four scheduling changes that move the number fastest.',
    read: '10 min',
  },
  {
    category: 'Marketing',
    title: 'Win back a lapsed guest',
    blurb: 'The segment, the offer and the timing that gets a 60-day-lapsed guest back through the door.',
    read: '6 min',
  },
  {
    category: 'Finance',
    title: 'Reading your P&L like an operator',
    blurb: 'Prime cost, the only ratio that matters weekly, and how to catch drift before the month closes.',
    read: '14 min',
  },
  {
    category: 'Technology',
    title: 'Switching POS without losing a night',
    blurb: 'A migration plan that keeps you open: menu build, staff training, and the cutover itself.',
    read: '9 min',
  },
];

const TOOLS = [
  { title: 'Food cost calculator', blurb: 'Plate cost and target price from a recipe.' },
  { title: 'Labor forecast template', blurb: 'Schedule against projected sales by daypart.' },
  { title: 'Break-even worksheet', blurb: 'Covers per night to clear fixed costs.' },
  { title: 'Menu pricing model', blurb: 'Contribution margin across the whole menu.' },
];

export default function ResourcesPage() {
  return (
    <>
      <section className="border-b border-ink-200 bg-gradient-to-b from-flame-50 to-white py-16">
        <div className="container-page">
          <SectionHeading
            eyebrow="Resources"
            title="Written by people who have worked the line"
            description="Practical guides and templates for the parts of the job nobody trains you for."
          />
        </div>
      </section>

      <section className="py-16">
        <div className="container-page">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {GUIDES.map((guide) => (
              <article
                key={guide.title}
                className="group flex flex-col rounded-2xl border border-ink-200 bg-white p-6 transition-shadow hover:shadow-lg"
              >
                <span className="text-[11px] font-bold uppercase tracking-wide text-flame-600">
                  {guide.category}
                </span>
                <h3 className="mt-2 text-[17px] leading-snug">{guide.title}</h3>
                <p className="mt-2 flex-1 text-[14px] leading-relaxed text-ink-600">{guide.blurb}</p>
                <span className="mt-5 flex items-center justify-between border-t border-ink-100 pt-4 text-[12px] font-semibold text-ink-500">
                  {guide.read} read
                  <Icon.ArrowRight
                    size={16}
                    className="text-ink-400 transition-transform group-hover:translate-x-1"
                  />
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-ink-200 bg-ink-50 py-16">
        <div className="container-page">
          <SectionHeading title="Free tools" description="Spreadsheets and calculators you can use tonight." />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TOOLS.map((tool) => (
              <div key={tool.title} className="rounded-xl border border-ink-200 bg-white p-5">
                <span className="mb-3 grid h-9 w-9 place-items-center rounded-lg bg-ink-950 text-white">
                  <Icon.Chart size={17} />
                </span>
                <h3 className="text-[15px]">{tool.title}</h3>
                <p className="mt-1.5 text-[13px] text-ink-600">{tool.blurb}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-[13px] text-ink-500">
            Want one of these walked through for your restaurant?{' '}
            <Link href="/demo" className="font-bold text-flame-600 hover:underline">
              Book a session
            </Link>
            .
          </p>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
