'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Sun, ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SmileSaveButtons, PrayerShareCard } from '@/components/PrayerActions';
import { HEADING_FONT } from '@/lib/theme';

type DailyPrayer = {
  id: number;
  slug: string;
  title: string;
  body: string;
  category: string;
  author_display: string | null;
  thanks_count: number;
};

type Category = { slug: string; name: string; emoji: string; prayer_count: number };

type Video = {
  video_id: string;
  title: string;
  thumbnail_url: string | null;
  published_at: string;
  prayer_slug: string | null;
};

const CHANNEL_URL = 'https://www.youtube.com/@FunnyPrayerCom';

const videoThumb = (video: Video): string =>
  video.thumbnail_url || `https://i.ytimg.com/vi/${video.video_id}/hqdefault.jpg`;

export default function HomePage() {
  const daily = useQuery<DailyPrayer>({
    queryKey: ['daily'],
    queryFn: async () => {
      const res = await fetch('/api/daily');
      if (!res.ok) throw new Error("Could not load today's prayer");
      const data = await res.json();
      return data.prayer;
    },
  });

  const categories = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories');
      if (!res.ok) throw new Error('Could not load categories');
      const data = await res.json();
      return data.categories;
    },
  });

  const prayer = daily.data;

  const videos = useQuery<Video[]>({
    queryKey: ['latest-videos'],
    queryFn: async () => {
      const res = await fetch('/api/videos/latest');
      if (!res.ok) throw new Error('Could not load videos');
      const data = await res.json();
      return data.videos;
    },
  });

  const videoList = videos.data || [];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">
      {/* Headline */}
      <section className="text-center space-y-3 pt-4">
        <div className="flex justify-center">
          <Sun className="w-12 h-12 text-[#FFD54A]" />
        </div>
        <h1 className={`${HEADING_FONT} text-5xl md:text-6xl font-bold text-[#3A2E2A]`}>
          A little prayer, a little smile
        </h1>
        <p className="text-lg text-[#7A6A60] max-w-xl mx-auto">
          Short, funny, kind prayers for real life — the wifi, the coffee, the friend having a hard
          day.
        </p>
        <Link href="/today">
          <Button className="rounded-full bg-[#F4795B] hover:bg-[#D95A3C] text-white text-lg font-bold px-8 py-6 mt-2">
            Read today&apos;s prayer <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </Link>
      </section>

      {/* Today's prayer */}
      <section>
        {daily.isLoading ? (
          <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-8 text-center text-[#7A6A60]">
            Finding today&apos;s prayer...
          </div>
        ) : daily.isError || !prayer ? (
          <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-8 text-center">
            <p className="font-bold text-[#3A2E2A]">No prayer today yet.</p>
            <p className="text-[#7A6A60] mt-1">
              Please check back soon — the kettle is still boiling.
            </p>
          </div>
        ) : (
          <div className="rounded-3xl bg-white border-2 border-[#FFD54A] shadow-sm p-6 md:p-10 space-y-6">
            <div className="flex items-center gap-2 text-sm font-bold text-[#2C6E9B] uppercase tracking-wide">
              <Sparkles className="w-4 h-4" /> Today&apos;s prayer
            </div>
            <h2 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>{prayer.title}</h2>
            <p className="text-lg leading-relaxed text-[#3A2E2A] whitespace-pre-line">
              {prayer.body}
            </p>
            {prayer.author_display && <p className="text-[#7A6A60]">— {prayer.author_display}</p>}
            <SmileSaveButtons
              prayerId={prayer.id}
              slug={prayer.slug}
              thanksCount={prayer.thanks_count}
            />
            <PrayerShareCard
              title={prayer.title}
              body={prayer.body}
              category={prayer.category}
              author={prayer.author_display}
            />
            <Link
              href={`/prayer/${prayer.slug}`}
              className="inline-block text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              Open today&apos;s prayer page
            </Link>
          </div>
        )}
      </section>

      {/* Latest videos — only appears once at least one video is synced */}
      {videoList.length > 0 && (
        <section className="space-y-4">
          <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>
            Latest Funny Prayer Videos
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {videoList.map((video: Video) => (
              <Link
                key={video.video_id}
                href={video.prayer_slug ? `/prayer/${video.prayer_slug}` : '/videos'}
                className="block w-[150px] shrink-0 space-y-1"
              >
                <span
                  className="relative block w-full overflow-hidden rounded-2xl border-2 border-[#F0E4D3] hover:border-[#FFD54A] bg-black"
                  style={{ aspectRatio: '9 / 16' }}
                >
                  <img
                    src={videoThumb(video)}
                    alt={video.title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="block text-sm font-semibold text-[#3A2E2A] line-clamp-2">
                  {video.title}
                </span>
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-3 items-center">
            <Link
              href="/videos"
              className="text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              See all videos
            </Link>
            <Link
              href={CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border-2 border-[#4FA3D9] text-[#2C6E9B] font-bold px-4 py-2 text-sm hover:bg-[#EAF4FB]"
            >
              Subscribe on YouTube
            </Link>
          </div>
        </section>
      )}

      {/* Category chips */}
      <section className="space-y-4">
        <h2 className={`${HEADING_FONT} text-3xl font-bold text-[#3A2E2A]`}>Pick a mood</h2>
        {categories.isLoading ? (
          <p className="text-[#7A6A60]">Loading categories...</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {(categories.data || []).map((cat) => (
              <Link
                key={cat.slug}
                href={`/prayers?category=${cat.slug}`}
                className="rounded-full border-2 border-[#4FA3D9] bg-white px-4 py-2 font-semibold text-[#2C6E9B] hover:bg-[#EAF4FB]"
              >
                {cat.emoji} {cat.name} · {cat.prayer_count}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
