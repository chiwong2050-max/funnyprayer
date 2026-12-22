import Link from 'next/link';
import { Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { VideoEmbed } from '@/components/VideoEmbed';
import { DEFAULT_SHARE_IMAGE, urlFor } from '@/lib/site';
import { prettyDate, firstLine } from '@/lib/prayers';
import {
  CHANNEL_URL,
  countVideos,
  embedUrlBare,
  getLatestVideos,
  thumbnailFallback,
  watchUrl,
} from '@/lib/videos';
import { HEADING_FONT } from '@/lib/theme';

export const dynamic = 'force-dynamic';

const PER_PAGE = 12;

const TITLE = 'Funny Prayer Videos — FunnyPrayer';
const DESCRIPTION =
  'Short, funny, kind prayer videos — a new one every night. Watch here or on YouTube.';

export async function generateMetadata() {
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: { canonical: urlFor('/videos') },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      type: 'website',
      url: urlFor('/videos'),
      siteName: 'FunnyPrayer',
      images: [
        {
          url: DEFAULT_SHARE_IMAGE,
          alt: 'Funny Prayer videos: short, funny, kind prayers to watch',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: TITLE,
      description: DESCRIPTION,
      images: [
        {
          url: DEFAULT_SHARE_IMAGE,
          alt: 'Funny Prayer videos: short, funny, kind prayers to watch',
        },
      ],
    },
  };
}

function publishedDate(iso: string): string {
  return iso ? prettyDate(iso.slice(0, 10)) : '';
}

export default async function VideosPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, parseInt(pageParam || '1', 10) || 1);

  const total = await countVideos();
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const videos = total > 0 ? await getLatestVideos(PER_PAGE, (page - 1) * PER_PAGE) : [];

  const itemListJsonLd =
    videos.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'ItemList',
          itemListElement: videos.map((video, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            item: {
              '@type': 'VideoObject',
              name: video.title,
              description: firstLine(video.description || video.title),
              thumbnailUrl: video.thumbnail_url || thumbnailFallback(video.video_id),
              uploadDate: video.published_at,
              embedUrl: embedUrlBare(video.video_id),
              url: video.prayer_slug ? urlFor(`/prayer/${video.prayer_slug}`) : watchUrl(video.video_id),
            },
          })),
        }
      : null;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {itemListJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
        />
      )}

      <div className="space-y-3 text-center">
        <h1 className={`${HEADING_FONT} text-4xl md:text-5xl font-bold text-[#3A2E2A]`}>
          Funny Prayer Videos
        </h1>
        <p className="text-lg text-[#7A6A60] max-w-xl mx-auto">
          A new short, funny prayer video every night — watch it here or on YouTube.
        </p>
        <Link href={CHANNEL_URL} target="_blank" rel="noopener noreferrer">
          <Button className="rounded-full bg-[#F4795B] hover:bg-[#D95A3C] text-white font-bold px-6">
            <Play className="w-4 h-4 mr-2" /> Subscribe on YouTube
          </Button>
        </Link>
      </div>

      {videos.length === 0 ? (
        <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-8 text-center space-y-4">
          <p className="font-bold text-[#3A2E2A]">
            Our first funny prayer video is on its way — new ones appear here every night.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link href="/prayers" className="text-[#2C6E9B] font-semibold underline underline-offset-4">
              Browse prayers
            </Link>
            <Link href={CHANNEL_URL} target="_blank" rel="noopener noreferrer">
              <Button
                variant="outline"
                className="rounded-full border-2 border-[#4FA3D9] text-[#2C6E9B] font-bold"
              >
                Subscribe on YouTube
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {videos.map((video, index) => {
              const showPlayer = page === 1 && index < 3;
              return (
                <div key={video.video_id} className="space-y-2">
                  {showPlayer ? (
                    <VideoEmbed videoId={video.video_id} title={video.title} compact />
                  ) : (
                    <Link
                      href={watchUrl(video.video_id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block mx-auto w-full max-w-[340px]"
                    >
                      <span
                        className="relative block w-full overflow-hidden rounded-2xl border-2 border-[#F0E4D3] hover:border-[#FFD54A] bg-black"
                        style={{ aspectRatio: '9 / 16' }}
                      >
                        <img
                          src={video.thumbnail_url || thumbnailFallback(video.video_id)}
                          alt={video.title}
                          width={480}
                          height={360}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="rounded-full bg-black/60 p-3">
                            <Play className="w-8 h-8 text-white" />
                          </span>
                        </span>
                      </span>
                    </Link>
                  )}
                  <div className="text-center space-y-1">
                    <p className="font-bold text-[#3A2E2A]">{video.title}</p>
                    {publishedDate(video.published_at) && (
                      <p className="text-sm text-[#7A6A60]">
                        {publishedDate(video.published_at)}
                      </p>
                    )}
                    {video.prayer_slug && (
                      <p>
                        <Link
                          href={`/prayer/${video.prayer_slug}`}
                          className="text-[#2C6E9B] font-semibold underline underline-offset-4"
                        >
                          Read the full prayer
                        </Link>
                      </p>
                    )}
                    <p>
                      <a
                        href={watchUrl(video.video_id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#2C6E9B] font-semibold underline underline-offset-4"
                      >
                        Watch on YouTube
                      </a>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-4 pt-4">
              {page > 1 ? (
                <Link
                  href={`/videos?page=${page - 1}`}
                  className="text-[#2C6E9B] font-semibold underline underline-offset-4"
                >
                  Previous
                </Link>
              ) : (
                <span />
              )}
              <span className="text-[#7A6A60] font-semibold">
                Page {page} of {totalPages}
              </span>
              {page < totalPages ? (
                <Link
                  href={`/videos?page=${page + 1}`}
                  className="text-[#2C6E9B] font-semibold underline underline-offset-4"
                >
                  Next
                </Link>
              ) : (
                <span />
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
