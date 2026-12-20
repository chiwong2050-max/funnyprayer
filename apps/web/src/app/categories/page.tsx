import Link from 'next/link';
import { sql } from '@/app/api/utils/sql';
import { breadcrumbJsonLd, itemListJsonLd, urlFor, pageMetadata } from '@/lib/site';
import { HEADING_FONT } from '@/lib/theme';

export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  title: 'Categories — FunnyPrayer',
  description:
    'Browse prayers by mood: morning laughs, patience, gratitude, family, friends and more.',
  url: urlFor('/categories'),
});

export default async function CategoriesPage() {
  const rows = await sql`
    SELECT c.slug, c.name, c.emoji, count(p.id)::int AS prayer_count
    FROM categories c
    LEFT JOIN prayers p ON p.category = c.slug AND p.status = 'published'
    GROUP BY c.slug, c.name, c.emoji, c.sort
    ORDER BY c.sort`;

  const categories = rows as { slug: string; name: string; emoji: string; prayer_count: number }[];
  const jsonLd = [
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Categories', path: '/categories' },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: 'Categories',
      description:
        'Browse prayers by mood: morning laughs, patience, gratitude, family, friends and more.',
      url: urlFor('/categories'),
    },
    ...(categories.length > 0
      ? [
          itemListJsonLd(
            categories.map((cat) => ({
              name: `${cat.emoji} ${cat.name}`.trim(),
              url: urlFor(`/category/${cat.slug}`),
            }))
          ),
        ]
      : []),
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Categories</h1>
      <p className="text-[#7A6A60]">Pick a mood and see what is in the collection.</p>
      <div className="grid gap-3 md:grid-cols-2">
        {categories.map((cat) => (
          <Link
            key={cat.slug}
            href={`/category/${cat.slug}`}
            className="flex justify-between items-center rounded-2xl bg-white border-2 border-[#F0E4D3] p-4 hover:border-[#FFD54A]"
          >
            <span className="font-bold text-[#3A2E2A]">
              {cat.emoji} {cat.name}
            </span>
            <span className="text-sm text-[#7A6A60] font-semibold">
              {cat.prayer_count} prayer{cat.prayer_count === 1 ? '' : 's'}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
