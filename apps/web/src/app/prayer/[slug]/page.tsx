import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPrayerBySlug, getRelatedPrayers, firstLine, prayerDescription } from '@/lib/prayers';
import { breadcrumbJsonLd, urlFor } from '@/lib/site';
import { SmileSaveButtons } from '@/components/PrayerActions';
import { ShareCardMaker } from '@/components/ShareCardMaker';
import { SendToFriend } from '@/components/SendToFriend';
import { VideoEmbed } from '@/components/VideoEmbed';
import { PieSideImage } from '@/components/PieSideImage';
import { embedUrlBare, isValidVideoId, thumbnailFallback } from '@/lib/videos';
import { pieImageFor } from '@/lib/pie';
import { HEADING_FONT } from '@/lib/theme';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const prayer = await getPrayerBySlug(slug);
  if (!prayer) {
    return { title: 'Prayer — FunnyPrayer' };
  }
  const description = prayerDescription(prayer.title, prayer.body);
  const image = urlFor(`/api/og/${prayer.slug}`);
  return {
    title: `${prayer.title} — FunnyPrayer`,
    description,
    alternates: { canonical: urlFor(`/prayer/${prayer.slug}`) },
    openGraph: {
      title: prayer.title,
      description,
      type: 'article',
      url: urlFor(`/prayer/${prayer.slug}`),
      siteName: 'FunnyPrayer',
      images: [{ url: image, width: 1200, height: 630, alt: prayer.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title: prayer.title,
      description,
      images: [{ url: image, alt: prayer.title }],
    },
  };
}

export default async function PrayerPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const prayer = await getPrayerBySlug(slug);
  if (!prayer) notFound();

  const related = await getRelatedPrayers(prayer.category, prayer.id);

  const videoId = isValidVideoId(prayer.youtube_video_id) ? prayer.youtube_video_id : null;
  const sideImage = await pieImageFor(`/prayer/${prayer.slug}`, prayer.title);

  // Breadcrumb and article JSON-LD with real fields only
  const jsonLd = [
    breadcrumbJsonLd([
      { name: 'Home', path: '/' },
      { name: 'All prayers', path: '/prayers' },
      { name: prayer.title, path: `/prayer/${prayer.slug}` },
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: prayer.title,
      articleBody: prayer.body,
      datePublished: prayer.created_at,
      author: { '@type': 'Organization', name: 'FunnyPrayer' },
      publisher: { '@type': 'Organization', name: 'FunnyPrayer' },
      image: urlFor(`/api/og/${prayer.slug}`),
    },
  ];

  const videoJsonLd = videoId
    ? {
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        name: prayer.title,
        description: firstLine(prayer.body),
        thumbnailUrl: thumbnailFallback(videoId),
        uploadDate: prayer.created_at,
        embedUrl: embedUrlBare(videoId),
      }
    : null;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {videoJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(videoJsonLd) }}
        />
      )}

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
            <Link href="/prayers" className="hover:underline">
              All prayers
            </Link>
          </li>
          <li aria-hidden="true" className="text-[#7A6A60]">
            ›
          </li>
          <li aria-current="page" className="max-w-[16rem] truncate text-[#7A6A60] sm:max-w-xs">
            {prayer.title}
          </li>
        </ol>
      </nav>

      <article className="rounded-3xl bg-white border-2 border-[#FFD54A] p-6 md:p-10 space-y-6">
        <span className="inline-block rounded-full bg-[#EAF4FB] text-[#2C6E9B] text-base font-bold min-h-[44px] min-w-[44px] px-3 py-1">
          {prayer.category}
        </span>
        <h1 className={`${HEADING_FONT} text-4xl md:text-5xl font-bold text-[#3A2E2A]`}>
          {prayer.title}
        </h1>
        {sideImage && <PieSideImage src={sideImage.src} alt={sideImage.alt} />}
        <p className="text-lg leading-relaxed text-[#3A2E2A] whitespace-pre-line">{prayer.body}</p>
        {prayer.author_display && <p className="text-[#7A6A60]">— {prayer.author_display}</p>}
        {videoId && <VideoEmbed videoId={videoId} title={prayer.title} />}
        <SmileSaveButtons
          prayerId={prayer.id}
          slug={prayer.slug}
          thanksCount={prayer.thanks_count}
        />
        <SendToFriend title={prayer.title} body={prayer.body} slug={prayer.slug} />
        <ShareCardMaker
          title={prayer.title}
          body={prayer.body}
          category={prayer.category}
          author={prayer.author_display}
        />
      </article>

      {related.length > 0 && (
        <section className="space-y-3">
          <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>More like this</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {related.map((rel: any) => (
              <Link
                key={rel.slug}
                href={`/prayer/${rel.slug}`}
                className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-4 font-semibold text-[#3A2E2A] min-h-[44px] hover:border-[#FFD54A]"
              >
                {rel.title}
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
