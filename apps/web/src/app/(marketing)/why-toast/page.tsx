import type { Metadata } from 'next';
import { Icon } from '@/components/ui/icons';
import { CallToAction, Quote, SectionHeading, StatBlock } from '@/components/marketing/sections';

export const metadata: Metadata = {
  title: 'Why Toast',
  description: 'Why restaurants move to one platform — and what changes when they do.',
};

const REASONS = [
  {
    icon: <Icon.Bolt size={22} />,
    title: 'One system, one truth',
    body: 'When the POS, the ordering page and payroll share a database, the reports stop disagreeing. Close-out becomes reading a number instead of building one.',
  },
  {
    icon: <Icon.Shield size={22} />,
    title: 'Built to survive service',
    body: 'Offline mode, spill-resistant hardware, and an interface designed for someone moving fast with wet hands.',
  },
  {
    icon: <Icon.Users size={22} />,
    title: 'Staff learn it in a shift',
    body: 'New servers ring their first table on day one. Training time is a real cost, and this is where most of it disappears.',
  },
  {
    icon: <Icon.Store size={22} />,
    title: 'Restaurants only',
    body: 'Not a retail system with a restaurant skin. Coursing, seat numbers, 86ing, tip pooling and voids are first-class, not workarounds.',
  },
  {
    icon: <Icon.Chart size={22} />,
    title: 'Numbers you can act on',
    body: 'Labor against sales, margin per item, sales by hour. Reports that change a decision, not ones you print and file.',
  },
  {
    icon: <Icon.Phone size={22} />,
    title: 'Support that has worked a shift',
    body: 'Twenty-four hours a day, from people who know what a Friday at eight actually looks like.',
  },
];

export default function WhyToastPage() {
  return (
    <>
      <section className="border-b border-ink-200 bg-gradient-to-b from-flame-50 to-white py-16">
        <div className="container-page">
          <SectionHeading
            eyebrow="Why Toast"
            title="Because running five systems is its own second job"
            description="Most restaurants end up with a POS, an ordering tablet, a payroll app, a spreadsheet, and a folder of PDFs that never quite agree. This replaces the whole pile."
          />
        </div>
      </section>

      <section className="py-20">
        <div className="container-page">
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {REASONS.map((reason) => (
              <div key={reason.title} className="rounded-2xl border border-ink-200 bg-white p-6">
                <span className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-flame-50 text-flame-600">
                  {reason.icon}
                </span>
                <h3 className="text-[17px]">{reason.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-600">{reason.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-ink-200 bg-ink-950 py-16 text-white">
        <div className="container-page grid grid-cols-2 gap-8 lg:grid-cols-4">
          <StatBlock value="120k+" label="Locations" />
          <StatBlock value="4 hrs" label="Saved weekly on close-out" />
          <StatBlock value="6%" label="Average check lift" />
          <StatBlock value="< 1 wk" label="Typical time to go live" />
        </div>
      </section>

      <section className="py-20">
        <div className="container-page">
          <SectionHeading title="Operators, in their words" />
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            <Quote
              quote="I used to reconcile three systems every Sunday. Now I read one report and go home."
              name="Marisol Cruz"
              role="Owner"
              restaurant="Casa Verde"
            />
            <Quote
              quote="Training a new server used to take a week of shadowing. It takes a shift now."
              name="Tomás Ferreira"
              role="Service Director"
              restaurant="Alba"
            />
            <Quote
              quote="Seeing labor percentage move in real time changed how I write the schedule."
              name="Grace Lindqvist"
              role="GM"
              restaurant="North Pier"
            />
          </div>
        </div>
      </section>

      <CallToAction />
    </>
  );
}
