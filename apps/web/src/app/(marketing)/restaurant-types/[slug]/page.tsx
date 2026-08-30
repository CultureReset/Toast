import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { MarketingPageBody } from '@/components/marketing/MarketingPageBody';
import { SEGMENT_PAGES } from '@/lib/content';

export function generateStaticParams() {
  return Object.keys(SEGMENT_PAGES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = SEGMENT_PAGES[slug];
  if (!page) return { title: 'Not found' };
  return { title: page.title, description: page.intro };
}

export default async function SegmentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = SEGMENT_PAGES[slug];
  if (!page) notFound();
  return <MarketingPageBody page={page} />;
}
