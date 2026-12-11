import sql from '@/app/api/utils/sql';

// Server-side helpers for the nightly YouTube Shorts. The server job
// /opt/funnyprayer-yt-sync fills the youtube_videos table (and the
// youtube_video_id column on prayers); the app only reads it.
// Every query is wrapped so a database without the new table or column still
// builds and runs — it just returns nothing.

export const CHANNEL_URL = 'https://www.youtube.com/@FunnyPrayerCom';

/** True only for a real 11-character YouTube id. Never embed anything else. */
export function isValidVideoId(id: unknown): id is string {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id);
}

/** Privacy-friendly embed URL (no cookies until play). */
export function embedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`;
}

/** The same embed URL without query parameters, for structured data. */
export function embedUrlBare(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}`;
}

/** The public Shorts link for a video. */
export function watchUrl(id: string): string {
  return `https://www.youtube.com/shorts/${id}`;
}

/** A thumbnail that always exists, used when the stored one is missing. */
export function thumbnailFallback(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

export type Video = {
  video_id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  published_at: string;
  prayer_slug: string | null;
  prayer_title: string | null;
};

function toIsoString(value: unknown): string {
  const date = new Date(value as string | number | Date);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

/** Newest videos first. Returns [] if the table is missing. */
export async function getLatestVideos(limit = 12, offset = 0): Promise<Video[]> {
  try {
    const rows = await sql`
      SELECT v.video_id, v.title, v.description, v.thumbnail_url,
             v.published_at,
             COALESCE(p.slug, v.prayer_slug) AS prayer_slug,
             p.title AS prayer_title
      FROM youtube_videos v
      LEFT JOIN prayers p ON p.id = v.prayer_id AND p.status = 'published'
      ORDER BY v.published_at DESC
      LIMIT ${limit} OFFSET ${offset}`;
    return (rows as any[]).map((row) => ({
      video_id: String(row.video_id),
      title: String(row.title),
      description: row.description ?? null,
      thumbnail_url: row.thumbnail_url ?? null,
      published_at: toIsoString(row.published_at),
      prayer_slug: row.prayer_slug ?? null,
      prayer_title: row.prayer_title ?? null,
    }));
  } catch (error) {
    console.error('getLatestVideos failed', error);
    return [];
  }
}

/** How many videos are synced. Returns 0 if the table is missing. */
export async function countVideos(): Promise<number> {
  try {
    const rows = await sql`SELECT count(*)::int AS total FROM youtube_videos`;
    return rows[0]?.total ?? 0;
  } catch (error) {
    console.error('countVideos failed', error);
    return 0;
  }
}
