import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getCategories, getCategoryBySlug, getPublishedPrayers } from '@/lib/prayers';
import { PrayerSearchAndList } from '@/components/PrayerSearchAndList';
import { breadcrumbJsonLd, itemListJsonLd, urlFor, pageMetadata } from '@/lib/site';
import { HEADING_FONT } from '@/lib/theme';

export const dynamic = 'force-dynamic';

const PER_PAGE = 12;

const first = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? (value[0] ?? '') : (value ?? '');

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return { title: 'Category — FunnyPrayer' };
  }
  return pageMetadata({
    title: `${category.name} prayers — FunnyPrayer`,
    description: `Browse short, funny, kind prayers for ${category.name.toLowerCase()} — a little prayer, a little smile for everyday life. Family-friendly, free to read and share.`,
    url: urlFor(`/category/${category.slug}`),
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) notFound();

  const query = await searchParams;
  const search = first(query.search).trim();
  const sort = first(query.sort) || 'newest';
  const page = Math.max(1, parseInt(first(query.page) || '1', 10) || 1);

  const [initialData, categories] = await Promise.all([
    getPublishedPrayers({ search, category: slug, sort, page, perPage: PER_PAGE }),
    getCategories(),
  ]);
  const otherCategories = categories.filter((cat) => cat.slug !== slug);

  const jsonLd = [
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Categories', path: '/categories' },
      { name: category.name, path: `/category/${category.slug}` },
    ]),
    ...(initialData.prayers.length > 0
      ? [
          itemListJsonLd(
            initialData.prayers.map((prayer) => ({
              name: prayer.title,
              url: urlFor(`/prayer/${prayer.slug}`),
            }))
          ),
        ]
      : []),
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Link href="/categories" className="text-[#2C6E9B] font-semibold underline underline-offset-4">
        All categories
      </Link>
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>
        {category.emoji} {category.name}
      </h1>
      {otherCategories.length > 0 && (
        <nav aria-label="Other categories" className="flex flex-wrap gap-2">
          {otherCategories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="rounded-full border-2 border-[#F0E4D3] bg-white px-3 py-1.5 text-sm font-semibold text-[#2C6E9B] hover:border-[#FFD54A]"
            >
              {cat.emoji} {cat.name}
            </Link>
          ))}
        </nav>
      )}
      <PrayerSearchAndList
        lockedCategory={slug}
        categoryIntro={`Short, funny, kind prayers in the ${category.name.toLowerCase()} collection. Search, sort, and find the one that fits your day.`}
        initialData={initialData}
        initialCategories={categories}
        initialParams={{ search, category: slug, sort, page }}
      />
    </div>
  );
}
