import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { appsFromFeed, getSisterApps, resetFeedCache, FALLBACK_APPS } from './network-feed';

const sisters = (count: number) =>
  Array.from({ length: count }, (_, index) => ({
    d: `sister${index}.app`,
    n: `Sister ${index}`,
    p: `Number ${index}`,
  }));

const feedWith = (siteSisters: unknown[], aliases: Record<string, string> = {}) => ({
  sites: { 'funnyprayer.com': { sisters: siteSisters } },
  aliases,
});

describe('appsFromFeed', () => {
  it('maps this host’s sisters', () => {
    const apps = appsFromFeed(feedWith(sisters(3)), 'funnyprayer.com');
    expect(apps.map((app) => app.host)).toEqual(['sister0.app', 'sister1.app', 'sister2.app']);
    expect(apps[0].name).toBe('Sister 0');
    expect(apps[0].blurb).toBe('Number 0');
  });

  it('falls back to the feed host when the site address is not in the feed', () => {
    const apps = appsFromFeed(feedWith(sisters(2)), 'localhost');
    expect(apps).toHaveLength(2);
  });

  it('never links the site to itself, directly or through an alias', () => {
    const feed = feedWith([{ d: 'funnyprayer.com', n: 'FunnyPrayer', p: 'Self' }, ...sisters(1)], {
      'funnyprayer.com': 'funnyprayer.org',
    });
    const apps = appsFromFeed(feed, 'funnyprayer.org');
    expect(apps.map((app) => app.host)).toEqual(['sister0.app']);
  });

  it('never links parked, dead or AdSense-review hosts', () => {
    const apps = appsFromFeed(
      feedWith([
        { d: 'listenaudio.app', n: 'ListenAudio', p: 'x' },
        { d: 'aussiefinder.app', n: 'AussieFinder', p: 'x' },
        { d: 'neighborlocal.com', n: 'NeighborLocal', p: 'x' },
        ...sisters(1),
      ]),
      'funnyprayer.com'
    );
    expect(apps.map((app) => app.host)).toEqual(['sister0.app']);
  });

  it('caps the list at five links and drops duplicates', () => {
    const apps = appsFromFeed(feedWith([...sisters(6), ...sisters(2)]), 'funnyprayer.com');
    expect(apps).toHaveLength(5);
  });

  it('returns an empty list for a feed without this host', () => {
    expect(appsFromFeed({ sites: {} }, 'funnyprayer.com')).toEqual([]);
    expect(appsFromFeed(null, 'funnyprayer.com')).toEqual([]);
    expect(appsFromFeed('nope', 'funnyprayer.com')).toEqual([]);
  });
});

describe('getSisterApps', () => {
  const originalFeedUrl = process.env.NETWORK_FEED_URL;

  beforeEach(() => {
    resetFeedCache();
    process.env.NETWORK_FEED_URL = 'off';
  });

  afterEach(() => {
    resetFeedCache();
    if (originalFeedUrl === undefined) delete process.env.NETWORK_FEED_URL;
    else process.env.NETWORK_FEED_URL = originalFeedUrl;
  });

  it('falls back to the links the footer used to hardcode, with a utm source', async () => {
    const apps = await getSisterApps('funnyprayer.com');
    expect(apps).toHaveLength(FALLBACK_APPS.length);
    expect(apps.map((app) => app.host)).toEqual(FALLBACK_APPS.map((app) => app.host));
    expect(apps[0].url).toBe('https://ourfaith.app/?utm_source=funnyprayer.com');
  });

  it('never returns an empty strip', async () => {
    const apps = await getSisterApps('funnyprayer.com');
    expect(apps.length).toBeGreaterThan(0);
    expect(apps.length).toBeLessThanOrEqual(5);
  });
});
