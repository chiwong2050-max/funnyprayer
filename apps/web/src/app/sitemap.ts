import type { MetadataRoute } from 'next';
import { sql } from '@/app/api/utils/sql';
import { todayInTz } from '@/lib/prayers';
import { urlFor } from '@/lib/site';
import { countVideos, getLatestVideos, videoPath } from '@/lib/videos';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const today = todayInTz();
  const prayers =
    await sql`SELECT slug, created_at FROM prayers WHERE status = 'published' ORDER BY created_at DESC LIMIT 500`;
  const days = await sql`
    SELECT s.date::text AS date FROM daily_schedule s JOIN prayers p ON p.id = s.prayer_id
    WHERE s.date <= ${today} AND p.status = 'published' ORDER BY s.date DESC LIMIT 365`;
  const categories = await sql`SELECT slug FROM categories ORDER BY sort`;

  // Only list /videos once at least one video exists, to avoid a thin page.
  const videoCount = await countVideos();
  const latestVideos = videoCount >= 1 ? await getLatestVideos(500) : [];
  const latestVideo = latestVideos[0];

  return [
    { url: urlFor('/'), priority: 1 },
    { url: urlFor('/today'), priority: 0.9 },
    { url: urlFor('/prayers'), priority: 0.9 },
    { url: urlFor('/categories'), priority: 0.7 },
    { url: urlFor('/day-archive'), priority: 0.7 },
    ...(videoCount >= 1
      ? [{ url: urlFor('/videos'), priority: 0.8, lastModified: latestVideo?.published_at }]
      : []),
    ...latestVideos.map((video) => ({
      url: urlFor(videoPath(video)),
      lastModified: video.published_at || undefined,
      priority: 0.7,
    })),
    { url: urlFor('/submit'), priority: 0.6 },
    { url: urlFor('/about'), priority: 0.4 },
    { url: urlFor('/faq'), priority: 0.4 },
    { url: urlFor('/terms'), priority: 0.3 },
    { url: urlFor('/privacy'), priority: 0.3 },
    { url: urlFor('/contact'), priority: 0.4 },
    ...categories.map((category: any) => ({
      url: urlFor(`/category/${category.slug}`),
      priority: 0.6,
    })),
    ...prayers.map((p: any) => ({
      url: urlFor(`/prayer/${p.slug}`),
      lastModified: p.created_at,
      priority: 0.8,
    })),
    ...days.map((d: any) => ({
      url: urlFor(`/day/${d.date}`),
      priority: 0.6,
    })),
  ];
}
