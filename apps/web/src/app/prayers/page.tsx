import { PrayerSearchAndList } from '@/components/PrayerSearchAndList';
import { getCategories, getPublishedPrayers } from '@/lib/prayers';
import { breadcrumbJsonLd, itemListJsonLd, urlFor } from '@/lib/site';
import { HEADING_FONT } from '@/lib/theme';

export const dynamic = 'force-dynamic';

const PER_PAGE = 12;

const first = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? (value[0] ?? '') : (value ?? '');

export default async function BrowsePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const search = first(params.search).trim();
  const category = first(params.category).trim();
  const sort = first(params.sort) || 'newest';
  const page = Math.max(1, parseInt(first(params.page) || '1', 10) || 1);

  const [initialData, initialCategories] = await Promise.all([
    getPublishedPrayers({ search, category, sort, page, perPage: PER_PAGE }),
    getCategories(),
  ]);

  const jsonLd = [
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Prayers', path: '/prayers' },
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
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Browse prayers</h1>
      <PrayerSearchAndList
        initialData={initialData}
        initialCategories={initialCategories}
        initialParams={{ search, category, sort, page }}
      />
    </div>
  );
}
