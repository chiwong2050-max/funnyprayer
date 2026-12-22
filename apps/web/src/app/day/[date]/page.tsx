import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  getDailyPrayer,
  shiftDateString,
  prettyDate,
  isPubliclyVisible,
  firstLine,
} from '@/lib/prayers';
import { breadcrumbJsonLd, urlFor } from '@/lib/site';
import { SmileSaveButtons } from '@/components/PrayerActions';
import { SaveTodayButton } from '@/components/SaveTodayButton';
import { RandomPrayerButton } from '@/components/RandomPrayerButton';
import { VideoEmbed } from '@/components/VideoEmbed';
import { PieSideImage } from '@/components/PieSideImage';
import { pieImageFor } from '@/lib/pie';
import { HEADING_FONT } from '@/lib/theme';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { title: 'Daily prayer — FunnyPrayer' };
  }
  const prayer = await getDailyPrayer(date);
  if (!prayer) {
    return { title: `Daily prayer for ${prettyDate(date)} — FunnyPrayer` };
  }
  return {
    // Keep the date search phrase and the brand within ~65 characters.
    title: `Daily prayer for ${prettyDate(date)} — FunnyPrayer`,
    description: firstLine(prayer.body),
    alternates: { canonical: urlFor(`/day/${date}`) },
    openGraph: {
      title: prayer.title,
      description: firstLine(prayer.body),
      type: 'article',
      url: urlFor(`/day/${date}`),
      siteName: 'FunnyPrayer',
      images: [
        { url: urlFor(`/api/og/${prayer.slug}`), width: 1200, height: 630, alt: prayer.title },
      ],
    },
  };
}

export default async function DayPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !isPubliclyVisible(date)) {
    notFound();
  }

  const prayer = await getDailyPrayer(date);
  if (!prayer) notFound();

  const prev = shiftDateString(date, -1);
  const next = shiftDateString(date, 1);
  const nextVisible = isPubliclyVisible(next);

  const sideImage = await pieImageFor(`/day/${date}`, prayer.title);

  const jsonLd = [
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'Daily archive', path: '/day-archive' },
      { name: prettyDate(date), path: `/day/${date}` },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: prayer.title,
      articleBody: prayer.body,
      datePublished: `${date}T09:00:00Z`,
      author: { '@type': 'Organization', name: 'FunnyPrayer' },
      publisher: { '@type': 'Organization', name: 'FunnyPrayer' },
      image: urlFor(`/api/og/${prayer.slug}`),
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav aria-label="Breadcrumb" className="text-sm font-semibold">
        <ol className="flex flex-wrap items-center gap-2 text-[#2C6E9B]">
          <li>
            <Link href="/" className="hover:underline">
              Home
            </Link>
          </li>
          <li aria-hidden="true" className="text-[#7A6A60]">
            ›
          </li>
          <li>
            <Link href="/day-archive" className="hover:underline">
              Daily archive
            </Link>
          </li>
          <li aria-hidden="true" className="text-[#7A6A60]">
            ›
          </li>
          <li aria-current="page" className="text-[#7A6A60]">
            {prettyDate(date)}
          </li>
        </ol>
      </nav>

      <div className="flex justify-between gap-4">
        <Link
          href={`/day/${prev}`}
          className="inline-flex items-center gap-2 text-[#2C6E9B] font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Previous day
        </Link>
        {nextVisible && (
          <Link
            href={`/day/${next}`}
            className="inline-flex items-center gap-2 text-[#2C6E9B] font-semibold"
          >
            Next day <ArrowRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      <p className="text-[#7A6A60] font-semibold">{prettyDate(date)}</p>

      <article className="rounded-3xl bg-white border-2 border-[#FFD54A] p-6 md:p-10 space-y-6">
        <h1 className={`${HEADING_FONT} text-4xl md:text-5xl font-bold text-[#3A2E2A]`}>
          {prayer.title}
        </h1>
        {sideImage && <PieSideImage src={sideImage.src} alt={sideImage.alt} />}
        <p className="text-lg leading-relaxed text-[#3A2E2A] whitespace-pre-line">{prayer.body}</p>
        {prayer.author_display && <p className="text-[#7A6A60]">— {prayer.author_display}</p>}
        {prayer.youtube_video_id && (
          <VideoEmbed videoId={prayer.youtube_video_id} title={prayer.title} />
        )}
        <SmileSaveButtons
          prayerId={prayer.id}
          slug={prayer.slug}
          thanksCount={prayer.thanks_count}
        />
        <SaveTodayButton prayerId={prayer.id} />
      </article>

      <div className="flex flex-wrap gap-3 items-center">
        <RandomPrayerButton />
        <Link
          href="/day-archive"
          className="text-[#2C6E9B] font-semibold underline underline-offset-4"
        >
          Browse the daily archive
        </Link>
      </div>
    </div>
  );
}
