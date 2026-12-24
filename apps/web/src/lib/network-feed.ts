/**
 * Sister-app strip feed (https://tezza.dev/network.json).
 *
 * The funnel engine on OVH2 rebuilds the feed every morning with the 3-5
 * same-topic sister apps for this site. It is fetched server-side with a small
 * in-memory cache, so the footer renders the links directly: no client JS and
 * no third-party request from the browser, which keeps the page working under
 * a strict Content-Security-Policy that only allows our own origin.
 * If the feed is down we keep serving the last good list, and fall back to the
 * links the footer used to hardcode — the strip is never empty.
 */

import { resolveSiteUrl } from './site';
// Node's own fetch, not Next's patched one: a cached `fetch` here would mark
// every static page as dynamic and put the feed in Next's data cache.
import { fetch as nodeFetch } from 'undici';

/** One sister app as the strip renders it. */
export type SisterApp = { host: string; name: string; blurb: string; url: string };

/** A feed entry before the link (which carries the utm source) is added. */
type FeedApp = Omit<SisterApp, 'url'>;

/** The feed address; NETWORK_FEED_URL overrides it for tests. */
const DEFAULT_FEED_URL = 'https://tezza.dev/network.json';

/** A loaded list stays fresh for 6 hours; the feed itself is rebuilt daily. */
const CACHE_TTL_MS = 6 * 60 * 60 * 1000;

/** Do not let a slow feed hold up a page render for more than this. */
const FETCH_TIMEOUT_MS = 2500;

/** After a failed fetch, wait this long before trying the feed again. */
const ERROR_COOLDOWN_MS = 5 * 60 * 1000;

/** Never render more than this many sister links. */
const MAX_APPS = 5;

/** The live host the feed is keyed by, used when the site address is not set yet. */
const FEED_HOST = 'funnyprayer.com';

/** Hard safety net: whatever the feed says, these hosts are never linked. */
const BLOCKED_HOSTS = new Set([
  'listenaudio.app',
  'localaus.xyz',
  'ausstay.app',
  'aussiefinder.app',
  'localaus.app',
  'neighborlocal.com',
  'localeventfinder.com',
]);

/** Shown when the feed has never loaded: the links the footer used to hardcode. */
const FALLBACK_APPS = [
  { host: 'ourfaith.app', name: 'Our Faith', blurb: 'community to pray, worship and find church' },
  { host: 'pocketfaith.app', name: 'PocketFaith', blurb: 'free Christian worship songs by mood' },
  { host: 'radios.place', name: 'Radios.place', blurb: 'free nonstop radio stations' },
  {
    host: 'just10minutes.app',
    name: 'Just 10 Minutes',
    blurb: 'take a free 10-minute motivation and focus break',
  },
  {
    host: 'mentalhealthmusic.app',
    name: 'Mental Health Music',
    blurb: 'listen to calm songs picked for how you feel',
  },
];

/** Something that can plausibly be a hostname (lowercase, dotted, no scheme). */
const HOSTNAME_RE = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

type FeedSister = { d?: unknown; n?: unknown; p?: unknown };
type FeedDocument = {
  sites?: Record<string, { sisters?: unknown }>;
  aliases?: Record<string, unknown>;
};

/** Module-level cache, shared by every render in this process. */
const state = {
  apps: null as FeedApp[] | null,
  fetchedAt: 0,
  errorAt: 0,
  loading: null as Promise<void> | null,
};

const feedUrl = (): string => (process.env.NETWORK_FEED_URL || DEFAULT_FEED_URL).trim();

/** Tests set NETWORK_FEED_URL=off so the suite never touches the network. */
const feedDisabled = (url: string): boolean => /^(off|false|none|disabled)$/i.test(url);

/** The hostname this site serves as, e.g. funnyprayer.com, from the site address. */
export const siteHost = (): string => {
  try {
    return new URL(resolveSiteUrl(process.env)).hostname.toLowerCase();
  } catch {
    return FEED_HOST;
  }
};

/** Resolve a host through the feed aliases (.com can map to a canonical host). */
const canonicalHost = (host: string, aliases: Record<string, unknown>): string => {
  const mapped = aliases[host];
  return String(mapped || host)
    .trim()
    .toLowerCase();
};

/**
 * The hosts this site can be reached as: the address it is served on plus the
 * host the feed is keyed by (they differ when APP_URL is unset, e.g. at build).
 */
const hostCandidates = (selfHost: string): string[] => {
  const candidates = [selfHost.trim().toLowerCase(), FEED_HOST];
  return candidates.filter(
    (host, index) => HOSTNAME_RE.test(host) && candidates.indexOf(host) === index
  );
};

/** Hosts that would point the strip back at this site (self plus its aliases). */
const selfHosts = (candidates: string[], aliases: Record<string, unknown>): Set<string> => {
  const blocked = new Set<string>();
  for (const host of candidates) {
    blocked.add(host);
    blocked.add(`www.${host}`);
  }
  for (const [alias, target] of Object.entries(aliases)) {
    const resolved = canonicalHost(String(target), aliases);
    if (!candidates.includes(resolved)) continue;
    const aliasHost = String(alias).trim().toLowerCase();
    blocked.add(aliasHost);
    blocked.add(`www.${aliasHost}`);
  }
  return blocked;
};

/**
 * Pure mapping from a feed document to the rendered app list: finds this host's
 * entry (following aliases), drops unusable, blocked and self-pointing entries,
 * and caps the list at 5.
 */
export const appsFromFeed = (feed: unknown, selfHost: string): FeedApp[] => {
  if (!feed || typeof feed !== 'object') return [];
  const doc = feed as FeedDocument;
  const sites = doc.sites;
  if (!sites || typeof sites !== 'object') return [];
  const aliases = doc.aliases && typeof doc.aliases === 'object' ? doc.aliases : {};
  const candidates = hostCandidates(selfHost);
  const blocked = selfHosts(candidates, aliases);

  for (const candidate of candidates) {
    // Try the host as given and as the feed resolves it through aliases.
    const keys = Array.from(new Set([candidate, canonicalHost(candidate, aliases)]));
    const site = keys.map((key) => sites[key]).find((entry) => !!entry);
    const sisters = site && Array.isArray(site.sisters) ? (site.sisters as FeedSister[]) : [];
    const apps: FeedApp[] = [];
    const seen = new Set<string>();
    for (const sister of sisters) {
      if (apps.length >= MAX_APPS) break;
      if (!sister || typeof sister !== 'object') continue;
      const host = String(sister.d || '')
        .trim()
        .toLowerCase();
      if (!HOSTNAME_RE.test(host)) continue;
      if (blocked.has(host) || blocked.has(`www.${host}`)) continue;
      if (BLOCKED_HOSTS.has(host) || BLOCKED_HOSTS.has(`www.${host}`)) continue;
      if (seen.has(host)) continue;
      seen.add(host);
      apps.push({
        host,
        name: String(sister.n || '').trim() || host,
        blurb: String(sister.p || '')
          .trim()
          .slice(0, 140),
      });
    }
    if (apps.length) return apps;
  }
  return [];
};

/** Feed entries carry no link; build the plain https link with the utm source. */
const withLinks = (apps: FeedApp[], selfHost: string): SisterApp[] => {
  // A local dev address is not a useful source tag; report the live host instead.
  const source = HOSTNAME_RE.test(selfHost.trim().toLowerCase())
    ? selfHost.trim().toLowerCase()
    : FEED_HOST;
  return apps.map((app) => ({ ...app, url: `https://${app.host}/?utm_source=${source}` }));
};

const fetchFeed = async (url: string): Promise<unknown> => {
  const res = await nodeFetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`feed responded with HTTP ${res.status}`);
  return res.json();
};

/** Fetch and validate the feed; null when the feed is disabled for tests. */
const loadFresh = async (selfHost: string): Promise<FeedApp[] | null> => {
  const url = feedUrl();
  if (feedDisabled(url)) return null;
  const apps = appsFromFeed(await fetchFeed(url), selfHost);
  if (!apps.length) throw new Error('feed listed no usable sister apps for this host');
  return apps;
};

const adopt = (apps: FeedApp[] | null): void => {
  if (!apps) return;
  state.apps = apps;
  state.fetchedAt = Date.now();
};

/** Refresh a stale list without holding up the page render. */
const refreshInBackground = (selfHost: string): void => {
  if (feedDisabled(feedUrl()) || Date.now() - state.errorAt < ERROR_COOLDOWN_MS) return;
  loadFresh(selfHost)
    .then(adopt)
    .catch((error) => {
      state.errorAt = Date.now();
      console.error('[network-feed] sister-app feed refresh failed', error);
    });
};

/**
 * Resolve the sister apps for a page render: fresh cache, stale cache (with a
 * background refresh), one shared cold fetch, or the fallback links. Never
 * rejects, so a feed problem can never break a page.
 */
export const getSisterApps = async (selfHost = siteHost()): Promise<SisterApp[]> => {
  const now = Date.now();
  if (state.apps && now - state.fetchedAt < CACHE_TTL_MS) return withLinks(state.apps, selfHost);
  if (state.apps) {
    refreshInBackground(selfHost);
    return withLinks(state.apps, selfHost);
  }
  if (feedDisabled(feedUrl()) || now - state.errorAt < ERROR_COOLDOWN_MS) {
    return withLinks(FALLBACK_APPS, selfHost);
  }
  if (!state.loading) {
    state.loading = loadFresh(selfHost)
      .then(adopt)
      .catch((error) => {
        state.errorAt = Date.now();
        console.error('[network-feed] sister-app feed unavailable, using fallback links', error);
      })
      .finally(() => {
        state.loading = null;
      });
  }
  await state.loading;
  return withLinks(state.apps || FALLBACK_APPS, selfHost);
};

/** Clear the in-memory cache; used by tests to pin a specific feed state. */
export const resetFeedCache = (): void => {
  state.apps = null;
  state.fetchedAt = 0;
  state.errorAt = 0;
  state.loading = null;
};

export { FALLBACK_APPS };
