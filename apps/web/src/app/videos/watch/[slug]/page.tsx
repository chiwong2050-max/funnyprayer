import Link from 'next/link';
import { notFound } from 'next/navigation';
import { VideoEmbed } from '@/components/VideoEmbed';
import { breadcrumbJsonLd, urlFor } from '@/lib/site';
import { firstLine, prayerDescription, prettyDate } from '@/lib/prayers';
import { HEADING_FONT } from '@/lib/theme';
import {
  embedUrlBare,
  getRelatedVideos,
  getVideoById,
  isValidVideoId,
  videoPath,
  videoSlug,
  videoThumbnail,
  type Video,
} from '@/lib/videos';

export const dynamic = 'force-dynamic';

async function loadVideo(slug: string): Promise<Video | null> {
  const match = /^(.+)-([A-Za-z0-9_-]{11})$/.exec(slug);
  if (!match) return null;
  const [, , videoId] = match;
  if (!isValidVideoId(videoId)) return null;
  const video = await getVideoById(videoId);
  if (!video) return null;
  if (videoSlug(video) !== slug) return null;
  return video;
}

function metaDescription(video: Video): string {
  const context =
    (video.description || '').replace(/\s+/g, ' ').trim() ||
    (video.prayer_body ? firstLine(video.prayer_body) : '') ||
    'a short, funny, kind prayer video from FunnyPrayer';
  return prayerDescription(video.title, context);
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const video = await loadVideo(slug);
  if (!video) {
    return {
      title: 'Video not found — FunnyPrayer',
      robots: { index: false, follow: false },
    };
  }

  const title = `${video.title} — Funny Prayer Video | FunnyPrayer`;
  const description = metaDescription(video);
  const url = urlFor(videoPath(video));
  const image = videoThumbnail(video);

  return {
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true },
    openGraph: {
      title,
      description,
      type: 'article',
      url,
      siteName: 'FunnyPrayer',
      images: [{ url: image, alt: video.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [{ url: image, alt: video.title }],
    },
  };
}

export default async function VideoWatchPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const video = await loadVideo(slug);
  if (!video) notFound();

  const related = await getRelatedVideos(video.video_id, 6);
  const path = videoPath(video);
  const description =
    (video.description || '').replace(/\s+/g, ' ').trim() ||
    (video.prayer_body ? firstLine(video.prayer_body) : '') ||
    `A short, funny, kind prayer video called ${video.title}.`;
  const categorySlug = video.category_slug;
  const categoryLabel = categorySlug
    ? categorySlug.replace(/-/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
    : '';

  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Videos', path: '/videos' },
    { name: video.title, path },
  ];

  const jsonLd = [
    breadcrumbJsonLd(breadcrumbs),
    {
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: video.title,
      description: metaDescription(video),
      thumbnailUrl: videoThumbnail(video),
      ...(video.published_at ? { uploadDate: video.published_at } : {}),
      embedUrl: embedUrlBare(video.video_id),
      contentUrl: embedUrlBare(video.video_id),
      url: urlFor(path),
      publisher: { '@type': 'Organization', name: 'FunnyPrayer', url: urlFor('/') },
    },
  ];

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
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
            <Link href="/videos" className="hover:underline">
              Videos
            </Link>
          </li>
          <li aria-hidden="true" className="text-[#7A6A60]">
            ›
          </li>
          <li aria-current="page" className="max-w-[16rem] truncate text-[#7A6A60] sm:max-w-xs">
            {video.title}
          </li>
        </ol>
      </nav>

      <article className="rounded-3xl bg-white border-2 border-[#FFD54A] p-6 md:p-10 space-y-6">
        <header className="space-y-3 text-center">
          <h1 className={`${HEADING_FONT} text-3xl md:text-4xl font-bold text-[#3A2E2A]`}>
            {video.title}
          </h1>
          {video.published_at && (
            <p className="text-sm font-semibold text-[#7A6A60]">
              {prettyDate(video.published_at.slice(0, 10))}
            </p>
          )}
        </header>

        <VideoEmbed
          videoId={video.video_id}
          title={video.title}
          thumbnailUrl={video.thumbnail_url}
        />

        <section className="space-y-3">
          <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A]`}>
            What this video covers
          </h2>
          <p className="text-lg leading-relaxed text-[#3A2E2A]">{description}</p>
          {video.prayer_body && (
            <p className="leading-relaxed text-[#3A2E2A]">
              {firstLine(video.prayer_body)}
            </p>
          )}
        </section>

        <section className="space-y-3">
          <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A]`}>
            About FunnyPrayer videos
          </h2>
          <p className="leading-relaxed text-[#3A2E2A]">
            FunnyPrayer videos are short, family-friendly prayers with a warm sense of humour —
            the kind you can watch on a tea break and still remember by dinner. Each one starts
            with an ordinary moment, adds a little laughter, and finishes with a genuine prayer.
            This clip, &ldquo;{video.title}&rdquo;, is part of that nightly series.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A]`}>
            Three tips for watching
          </h2>
          <ol className="list-decimal space-y-2 pl-5 leading-relaxed text-[#3A2E2A]">
            <li>
              Press play above with the sound on, then watch it a second time to catch the line
              that makes you smile.
            </li>
            <li>
              Pause after the clip and turn its idea into your own short prayer — one honest
              sentence is plenty.
            </li>
            <li>
              Save or share it with someone who could use a small laugh, and read the full prayer
              below if you would like the longer version.
            </li>
          </ol>
        </section>

        <section className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/videos"
            className="rounded-full border-2 border-[#4FA3D9] text-[#2C6E9B] font-bold px-4 py-2 text-sm hover:bg-[#EAF4FB]"
          >
            All funny prayer videos
          </Link>
          {video.prayer_slug && (
            <Link
              href={`/prayer/${video.prayer_slug}`}
              className="rounded-full border-2 border-[#F4795B] text-[#D95A3C] font-bold px-4 py-2 text-sm hover:bg-[#FFF1EC]"
            >
              {video.prayer_title ? `Read “${video.prayer_title}”` : 'Read the full prayer'}
            </Link>
          )}
          {categorySlug ? (
            <Link
              href={`/category/${categorySlug}`}
              className="rounded-full border-2 border-[#F0E4D3] text-[#3A2E2A] font-bold px-4 py-2 text-sm hover:border-[#FFD54A]"
            >
              More {categoryLabel || 'prayer'} prayers
            </Link>
          ) : (
            <Link
              href="/prayers"
              className="rounded-full border-2 border-[#F0E4D3] text-[#3A2E2A] font-bold px-4 py-2 text-sm hover:border-[#FFD54A]"
            >
              Browse all prayers
            </Link>
          )}
        </section>
      </article>

      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
            Related funny prayer videos
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => {
              const href = videoPath(item);
              return (
                <Link
                  key={item.video_id}
                  href={href}
                  className="group overflow-hidden rounded-2xl border-2 border-[#F0E4D3] bg-white hover:border-[#FFD54A]"
                >
                  <span className="relative block w-full bg-black" style={{ aspectRatio: '9 / 16' }}>
                    <img
                      src={videoThumbnail(item)}
                      alt={item.title}
                      width={480}
                      height={360}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                  </span>
                  <span className="block p-3 text-sm font-bold text-[#3A2E2A] group-hover:text-[#2C6E9B]">
                    {item.title}
                  </span>
                </Link>
              );
            })}
          </div>
          <p>
            <Link
              href="/videos"
              className="text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              Back to all FunnyPrayer videos
            </Link>
          </p>
        </section>
      )}
    </div>
  );
}
