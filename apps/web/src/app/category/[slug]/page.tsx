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

type CategoryExtra = {
  title: string;
  description: string;
  h1: string;
  intro: string;
  guide: { heading: string; paragraphs: string[] };
  faqs: { q: string; a: string }[];
};

/**
 * Hand-written extras for a category that answers a real long-tail search.
 * Only real prayers and features are described, and the page keeps its normal
 * list and filters, so it stays a useful hub instead of a thin keyword page.
 */
const CATEGORY_EXTRAS: Record<string, CategoryExtra> = {
  pets: {
    title: 'Funny Pet Prayers for Dogs, Cats and Goldfish | FunnyPrayer',
    description:
      'Short, funny pet prayers for dogs, cats and goldfish: the doorbell, the vet, the keyboard, the homework and one happy goldfish. Free to read and share.',
    h1: 'Pet prayers',
    intro:
      "FunnyPrayer's pets collection holds short, kind prayers for the animals who share our homes: a dog who barks at the doorbell, a cat who owns the keyboard, a dog at the vet, a puppy who ate the homework and a goldfish who greets every day like it is brand new. If you searched for how to pray for a goldfish, start with A Prayer for the Goldfish: thank God for your fish, notice how it swims the same happy circles, and ask to live a little more like that. Every prayer is family-friendly, free to read and easy to share.",
    guide: {
      heading: 'How to pray for a goldfish',
      paragraphs: [
        'A prayer for a pet does not need special words. The goldfish prayer is short enough to say while you feed the fish: thank God for the animal in front of you, notice the small thing it teaches, and ask for help with your own day. Its lesson is plain: the water is fine, the day is new, and there is food coming.',
        "If your goldfish is unwell, keep it simple and honest. Say the fish's name, say what worries you, and finish with the prayer's line, 'Help me live more like that.' When a dog is at the vet, the pets collection has a prayer for that too.",
      ],
    },
    faqs: [
      {
        q: 'How do you pray for a goldfish?',
        a: "Keep it short. In A Prayer for the Goldfish you thank God for the fish who greets every day like it is brand new, swimming the same happy circles, and you ask to live more like that: the water is fine, the day is new, and there is food coming. Say it slowly, out loud or in your head, and add your fish's name if you like.",
      },
      {
        q: 'What other pet prayers are in the collection?',
        a: 'There are prayers for a dog who barks at the doorbell, a cat who owns the keyboard, a dog at the vet, a puppy who ate the homework and the goldfish. Use the search box on this page to find one, or sort by newest, A to Z or most smiles.',
      },
      {
        q: 'Is there a prayer for a pet at the vet?',
        a: 'Yes. A Prayer for the Dog at the Vet asks God to be with the gentle hands that care for her and with every animal that cannot understand what is happening, and it thanks the people who look after our pets like family.',
      },
      {
        q: 'Can I share a pet prayer with someone?',
        a: 'Yes. Open any prayer and use Send to a friend, Copy link or Make share card, or tap Save to keep it on this device. It is all free and needs no account.',
      },
    ],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return { title: 'Category — FunnyPrayer' };
  }
  const extra = CATEGORY_EXTRAS[category.slug];
  return pageMetadata({
    title: extra?.title ?? `${category.name} prayers — FunnyPrayer`,
    description:
      extra?.description ??
      `Browse short, funny, kind prayers for ${category.name.toLowerCase()} — a little prayer, a little smile for everyday life. Family-friendly, free to read and share.`,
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
  const extra = CATEGORY_EXTRAS[category.slug];
  const goldfishPrayer = initialData.prayers.find((prayer) =>
    prayer.title.toLowerCase().includes('goldfish')
  );
  const vetPrayer = initialData.prayers.find((prayer) =>
    prayer.title.toLowerCase().includes('vet')
  );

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
    ...(extra
      ? [
          {
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: extra.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.q,
              acceptedAnswer: { '@type': 'Answer', text: faq.a },
            })),
          },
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
        {category.emoji} {extra?.h1 ?? category.name}
      </h1>
      {extra && <p className="text-lg leading-relaxed text-[#5A4A42]">{extra.intro}</p>}
      {otherCategories.length > 0 && (
        <nav aria-label="Other categories" className="flex flex-wrap gap-2">
          {otherCategories.map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="rounded-full border-2 border-[#F0E4D3] bg-white px-4 py-2 text-base font-semibold text-[#2C6E9B] hover:border-[#FFD54A] min-h-[44px] min-w-[44px]"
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

      {extra && (
        <>
          <section className="space-y-3 rounded-3xl bg-white border-2 border-[#F0E4D3] p-6">
            <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
              {extra.guide.heading}
            </h2>
            {extra.guide.paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-[#5A4A42] leading-relaxed">
                {paragraph}
              </p>
            ))}
            <div className="flex flex-wrap gap-2 pt-2">
              {goldfishPrayer && (
                <Link
                  href={`/prayer/${goldfishPrayer.slug}`}
                  className="rounded-full border-2 border-[#4FA3D9] bg-white px-4 py-2 font-semibold text-[#2C6E9B] hover:bg-[#EAF4FB]"
                >
                  Read {goldfishPrayer.title}
                </Link>
              )}
              {vetPrayer && (
                <Link
                  href={`/prayer/${vetPrayer.slug}`}
                  className="rounded-full border-2 border-[#4FA3D9] bg-white px-4 py-2 font-semibold text-[#2C6E9B] hover:bg-[#EAF4FB]"
                >
                  {vetPrayer.title}
                </Link>
              )}
              <Link
                href="/prayers"
                className="rounded-full border-2 border-[#F0E4D3] bg-white px-4 py-2 font-semibold text-[#2C6E9B] hover:bg-[#EAF4FB]"
              >
                Browse all prayers
              </Link>
              <Link
                href="/submit"
                className="rounded-full border-2 border-[#F0E4D3] bg-white px-4 py-2 font-semibold text-[#2C6E9B] hover:bg-[#EAF4FB]"
              >
                Send in your own prayer
              </Link>
            </div>
          </section>

          <section className="space-y-4">
            <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
              Questions about pet prayers
            </h2>
            <div className="space-y-4">
              {extra.faqs.map((faq) => (
                <div key={faq.q} className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-5">
                  <h3 className="font-bold text-[#3A2E2A]">{faq.q}</h3>
                  <p className="text-[#5A4A42] mt-2">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
