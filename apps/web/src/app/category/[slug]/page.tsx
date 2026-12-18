import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategoryBySlug } from '@/lib/prayers';
import { PrayerSearchAndList } from '@/app/prayers/page';
import { urlFor, pageMetadata } from '@/lib/site';
import { HEADING_FONT } from '@/lib/theme';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return { title: 'Category — FunnyPrayer' };
  }
  return pageMetadata({
    title: `${category.name} prayers — FunnyPrayer`,
    description: `Short, funny, kind ${category.name.toLowerCase()} prayers.`,
    url: urlFor(`/category/${category.slug}`),
  });
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <Link href="/prayers" className="text-[#2C6E9B] font-semibold underline underline-offset-4">
        All categories
      </Link>
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>
        {category.emoji} {category.name}
      </h1>
      <PrayerSearchAndList
        lockedCategory={slug}
        categoryIntro={`Short, funny, kind prayers in the ${category.name.toLowerCase()} collection. Search, sort, and find the one that fits your day.`}
      />
    </div>
  );
}
