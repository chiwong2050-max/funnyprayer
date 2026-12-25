import sql from '@/app/api/utils/sql';
import { isValidVideoId } from '@/lib/video-utils';

export {
  CHANNEL_NAME,
  CHANNEL_URL,
  embedUrl,
  embedUrlBare,
  isValidVideoId,
  slugifyTitle,
  thumbnailFallback,
  videoPath,
  videoSlug,
  videoThumbnail,
} from '@/lib/video-utils';

// Server-side helpers for the nightly YouTube Shorts. The server job
// /opt/funnyprayer-yt-sync fills the youtube_videos table (and the
// youtube_video_id column on prayers); the app only reads it.
// Every query is wrapped so a database without the new table or column still
// builds and runs — it just returns nothing.

export type Video = {
  video_id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  published_at: string;
  prayer_slug: string | null;
  prayer_title: string | null;
  prayer_body?: string | null;
  category_slug?: string | null;
};

function toIsoString(value: unknown): string {
  const date = new Date(value as string | number | Date);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function mapVideo(row: any): Video {
  return {
    video_id: String(row.video_id),
    title: String(row.title),
    description: row.description ?? null,
    thumbnail_url: row.thumbnail_url ?? null,
    published_at: toIsoString(row.published_at),
    prayer_slug: row.prayer_slug ?? null,
    prayer_title: row.prayer_title ?? null,
    prayer_body: row.prayer_body ?? null,
    category_slug: row.category_slug ?? null,
  };
}

/** Newest videos first. Returns [] if the table is missing. */
export async function getLatestVideos(limit = 12, offset = 0): Promise<Video[]> {
  try {
    const rows = await sql`
      SELECT v.video_id, v.title, v.description, v.thumbnail_url,
             v.published_at,
             COALESCE(p.slug, v.prayer_slug) AS prayer_slug,
             p.title AS prayer_title,
             p.body AS prayer_body,
             p.category AS category_slug
      FROM youtube_videos v
      LEFT JOIN prayers p ON p.id = v.prayer_id AND p.status = 'published'
      ORDER BY v.published_at DESC
      LIMIT ${limit} OFFSET ${offset}`;
    return (rows as any[]).map(mapVideo);
  } catch (error) {
    console.error('getLatestVideos failed', error);
    return [];
  }
}

/** One video by its YouTube id, or null when missing/invalid. */
export async function getVideoById(id: string): Promise<Video | null> {
  if (!isValidVideoId(id)) return null;
  try {
    const rows = await sql`
      SELECT v.video_id, v.title, v.description, v.thumbnail_url,
             v.published_at,
             COALESCE(p.slug, v.prayer_slug) AS prayer_slug,
             p.title AS prayer_title,
             p.body AS prayer_body,
             p.category AS category_slug
      FROM youtube_videos v
      LEFT JOIN prayers p ON p.id = v.prayer_id AND p.status = 'published'
      WHERE v.video_id = ${id}
      LIMIT 1`;
    const row = (rows as any[])[0];
    return row ? mapVideo(row) : null;
  } catch (error) {
    console.error('getVideoById failed', error);
    return null;
  }
}

/** Other recent videos for per-video related lists. Returns [] if missing. */
export async function getRelatedVideos(excludeId: string, limit = 6): Promise<Video[]> {
  try {
    const rows = await sql`
      SELECT v.video_id, v.title, v.description, v.thumbnail_url,
             v.published_at,
             COALESCE(p.slug, v.prayer_slug) AS prayer_slug,
             p.title AS prayer_title,
             p.body AS prayer_body,
             p.category AS category_slug
      FROM youtube_videos v
      LEFT JOIN prayers p ON p.id = v.prayer_id AND p.status = 'published'
      WHERE v.video_id != ${excludeId}
      ORDER BY v.published_at DESC
      LIMIT ${limit}`;
    return (rows as any[]).map(mapVideo);
  } catch (error) {
    console.error('getRelatedVideos failed', error);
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
