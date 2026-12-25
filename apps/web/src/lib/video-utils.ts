/** Plain channel name shown as credit text on videos. */
export const CHANNEL_NAME = 'FunnyPrayer';

export const CHANNEL_URL = 'https://www.youtube.com/@FunnyPrayerCom';

/** True only for a real 11-character YouTube id. Never embed anything else. */
export function isValidVideoId(id: unknown): id is string {
  return typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id);
}

/** Privacy-friendly click-to-play embed URL (no cookies until play). */
export function embedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`;
}

/** The same embed URL without query parameters, for structured data. */
export function embedUrlBare(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}`;
}

/** A thumbnail that always exists, used when the stored one is missing. */
export function thumbnailFallback(id: string): string {
  return `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

/** URL-safe title slug for a video's own on-site page. */
export function slugifyTitle(title: string): string {
  const slug = (title || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
  return slug || 'funny-prayer-video';
}

/** Stable on-site path for one video: /videos/watch/<slug>-<id>. */
export function videoPath(video: { video_id: string; title: string }): string {
  return `/videos/watch/${slugifyTitle(video.title)}-${video.video_id}`;
}

/** The path segment only, used to validate incoming video page slugs. */
export function videoSlug(video: { video_id: string; title: string }): string {
  return `${slugifyTitle(video.title)}-${video.video_id}`;
}

/** Absolute thumbnail URL, falling back to YouTube's always-present poster. */
export function videoThumbnail(
  video: { video_id: string; thumbnail_url?: string | null }
): string {
  return video.thumbnail_url || thumbnailFallback(video.video_id);
}
