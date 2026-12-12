import { createHash } from 'node:crypto';
import { urlFor } from '@/lib/site';

// Side/header cards are generated on the server and served by nginx from /_pie/.
// The app only reads them; it never generates images.
// Every read is wrapped so a page still renders when the files are missing.

/**
 * The /_pie/ slug for a URL path (path only — no domain, query or hash).
 * This must match the generator on the server exactly.
 */
export function pieSlug(pathname: string): string {
  let slug = pathname
    .replace(/^\/+|\/+$/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
  if (!slug) slug = 'home';
  if (slug.length > 80) {
    const hash = createHash('sha1').update(pathname).digest('hex').slice(0, 8);
    slug = `${slug.slice(0, 70)}-${hash}`;
  }
  return slug;
}

export type PieManifestEntry = {
  url?: string;
  side?: string;
  og?: string;
  alt?: string;
};

export type PieManifest = Record<string, PieManifestEntry>;

const MANIFEST_TTL_MS = 10 * 60 * 1000;
let manifestCache: { at: number; data: PieManifest | null } = { at: 0, data: null };

/** /_pie/manifest.json, cached in memory for ~10 minutes. Null when unreadable. */
export async function getPieManifest(): Promise<PieManifest | null> {
  const now = Date.now();
  if (now - manifestCache.at < MANIFEST_TTL_MS) {
    return manifestCache.data;
  }
  try {
    const res = await fetch(urlFor('/_pie/manifest.json'), {
      cache: 'no-store',
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) {
      manifestCache = { at: now, data: null };
      return null;
    }
    manifestCache = { at: now, data: (await res.json()) as PieManifest };
    return manifestCache.data;
  } catch (error) {
    console.error('getPieManifest failed', error);
    manifestCache = { at: now, data: null };
    return null;
  }
}

export type PieImage = { src: string; alt: string };

/**
 * The side image for a page, or null when its card has not been rendered yet
 * (or the manifest cannot be read). Callers render nothing for null.
 */
export async function pieImageFor(pathname: string, title: string): Promise<PieImage | null> {
  const slug = pieSlug(pathname);
  const manifest = await getPieManifest();
  const entry = manifest?.[slug];
  if (!entry) return null;
  // The manifest stores "side" as a bare file name. Use it only when it is
  // already an absolute path; otherwise build the /_pie/ URL from the slug.
  const declared = entry.side;
  const isAbsolute = typeof declared === 'string' && /^(\/|https?:)/.test(declared);
  return {
    src: isAbsolute ? declared : `/_pie/${slug}-side.webp`,
    alt: entry.alt || `${title} - illustrated header image`,
  };
}
