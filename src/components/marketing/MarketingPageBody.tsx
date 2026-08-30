import Link from 'next/link';
import { Button } from '@/components/ui';
import { Icon } from '@/components/ui/icons';
import { CallToAction, CheckList, Eyebrow, Quote, SectionHeading } from './sections';
import type { MarketingPage } from '@/lib/content';

/** Shared layout behind every product and restaurant-type page. */
export function MarketingPageBody({ page }: { page: MarketingPage }) {
  return (
    <>
      <section className="border-b border-ink-200 bg-gradient-to-b from-flame-50 to-white py-16 lg:py-20">
        <div className="container-page grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <Eyebrow>{page.eyebrow}</Eyebrow>
            <h1 className="mt-4 text-[38px] leading-[1.08] tracking-tight sm:text-[48px]">{page.title}</h1>
            <p className="mt-5 max-w-xl text-[18px] leading-relaxed text-ink-600">{page.intro}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/demo">
                <Button size="lg" className="w-full sm:w-auto">Get a demo</Button>
              </Link>
              <Link href="/signup">
                <Button size="lg" variant="outline" className="w-full sm:w-auto">Start free</Button>
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-ink-200 bg-white p-8 shadow-lg">
            <CheckList items={page.bullets} />
            {page.stat && (
              <div className="mt-8 border-t border-ink-100 pt-6 text-center">
                <p className="text-[40px] font-extrabold leading-none tracking-tight text-flame-500">
                  {page.stat.value}
                </p>
                <p className="mt-2 text-[13px] font-medium text-ink-500">{page.stat.label}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container-page">
          <SectionHeading eyebrow="What you get" title="The details that matter" />
          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {page.features.map((feature) => (
              <div key={feature.title} className="rounded-2xl border border-ink-200 bg-white p-6">
                <span className="mb-4 grid h-10 w-10 place-items-center rounded-xl bg-ink-950 text-white">
                  <Icon.Check size={18} strokeWidth={2.4} />
                </span>
                <h3 className="text-[16px]">{feature.title}</h3>
                <p className="mt-2 text-[14px] leading-relaxed text-ink-600">{feature.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {page.quote && (
        <section className="border-y border-ink-200 bg-ink-50 py-16">
          <div className="container-page max-w-2xl">
            <Quote {...page.quote} />
          </div>
        </section>
      )}

      <CallToAction />
    </>
  );
}
