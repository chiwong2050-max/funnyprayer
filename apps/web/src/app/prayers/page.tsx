import Link from 'next/link';
import { PrayerSearchAndList } from '@/components/PrayerSearchAndList';
import { getCategories, getPublishedPrayers } from '@/lib/prayers';
import { breadcrumbJsonLd, itemListJsonLd, urlFor } from '@/lib/site';
import { HEADING_FONT } from '@/lib/theme';

export const dynamic = 'force-dynamic';

const PER_PAGE = 12;

const first = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? (value[0] ?? '') : (value ?? '');

const PAGE_TITLE = 'Funny prayers to read online';
const PAGE_DESCRIPTION =
  'Read funny prayers online: short, kind prayers about wifi, coffee, Mondays and family life. Search, sort, smile and share. Free to read, no account needed.';

// Moods that suit someone looking for a prayer with humour in it.
const FEATURED_CATEGORIES = [
  'morning-laughs',
  'friends',
  'family',
  'patience',
  'work-and-school',
  'encouragement',
];

const FAQS = [
  {
    q: 'Are the funny prayers free to read online?',
    a: 'Yes. Every prayer on FunnyPrayer is free to read, search, save and share, and you do not need an account for any of it.',
  },
  {
    q: 'Can I search for a prayer about something specific?',
    a: 'Yes. Type a word such as wifi, coffee or patience and press Search, or use the microphone button to fill the box with your voice. You can also filter by mood and sort by newest, A to Z or most smiles.',
  },
  {
    q: 'Is the humour respectful?',
    a: "Always. The jokes come from everyday life, and every prayer is written to be warm and family-friendly. Nothing here mocks God, faith or anyone's beliefs.",
  },
  {
    q: 'Can I share a funny prayer with a friend?',
    a: 'Yes. Open any prayer and use Send to a friend to share the link, or make a prayer card image to send with it. Both work on phones, tablets and computers.',
  },
];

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
  const featuredCategories = initialCategories.filter((cat) =>
    FEATURED_CATEGORIES.includes(cat.slug)
  );

  const jsonLd = [
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Prayers', path: '/prayers' },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: urlFor('/prayers'),
    },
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
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQS.map((faq) => ({
        '@type': 'Question',
        name: faq.q,
        acceptedAnswer: { '@type': 'Answer', text: faq.a },
      })),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <nav aria-label="Breadcrumb" className="text-sm font-semibold text-[#2C6E9B]">
        <Link href="/" className="hover:underline underline-offset-4">
          Home
        </Link>
        <span className="text-[#7A6A60]"> / </span>
        <span className="text-[#7A6A60]">Prayers</span>
      </nav>
      <div className="space-y-3">
        <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>{PAGE_TITLE}</h1>
        <p className="text-lg leading-relaxed text-[#5A4A42]">
          FunnyPrayer is a free collection of short, funny prayers you can read online. Each one
          takes an ordinary moment — a spinning wifi wheel, a Monday morning, a cat on the keyboard,
          the last biscuit — and turns it into a small, honest prayer with a smile in it. If you
          want to pray with humour online, there is nothing to sign up for: search a word like
          coffee or patience, filter by mood, or sort by newest or most smiles, then read, save or
          share the ones that fit your day. The humour is gentle and family-friendly, and it never
          mocks God, faith or anyone&apos;s beliefs.
        </p>
      </div>

      <PrayerSearchAndList
        initialData={initialData}
        initialCategories={initialCategories}
        initialParams={{ search, category, sort, page }}
      />

      {featuredCategories.length > 0 && (
        <section className="space-y-3">
          <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A]`}>
            Find a funny prayer for your moment
          </h2>
          <p className="text-[#7A6A60]">
            Pick a mood, or start with{' '}
            <Link
              href="/today"
              className="font-semibold text-[#2C6E9B] underline underline-offset-4"
            >
              today&apos;s prayer
            </Link>
            . You can also{' '}
            <Link
              href="/categories"
              className="font-semibold text-[#2C6E9B] underline underline-offset-4"
            >
              see all categories
            </Link>{' '}
            or{' '}
            <Link
              href="/submit"
              className="font-semibold text-[#2C6E9B] underline underline-offset-4"
            >
              send in your own prayer
            </Link>
            .
          </p>
          <div className="flex flex-wrap gap-2">
            {featuredCategories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/category/${cat.slug}`}
                className="rounded-full border-2 border-[#4FA3D9] bg-white px-4 py-2 font-semibold text-[#2C6E9B] hover:bg-[#EAF4FB]"
              >
                {cat.emoji} {cat.name} · {cat.prayer_count}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A]`}>
          Questions about funny prayers online
        </h2>
        <div className="space-y-4">
          {FAQS.map((faq) => (
            <div key={faq.q} className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-5">
              <h3 className="font-bold text-[#3A2E2A]">{faq.q}</h3>
              <p className="text-[#5A4A42] mt-2">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
