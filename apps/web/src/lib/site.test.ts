import { describe, it, expect } from 'vitest';
import { resolveSiteUrl } from './site';

describe('resolveSiteUrl', () => {
  it('prefers APP_URL', () => {
    expect(resolveSiteUrl({ APP_URL: 'https://app.example.com', SITE_URL: 'https://site.example.com' })).toBe(
      'https://app.example.com'
    );
  });

  it('falls back to SITE_URL when APP_URL is unset', () => {
    expect(resolveSiteUrl({ SITE_URL: 'https://site.example.com' })).toBe('https://site.example.com');
  });

  it('falls back to the default when neither is set', () => {
    expect(resolveSiteUrl({})).toBe('https://funnyprayer.app');
  });

  it('treats an empty APP_URL as unset', () => {
    expect(resolveSiteUrl({ APP_URL: '', SITE_URL: 'https://site.example.com' })).toBe(
      'https://site.example.com'
    );
  });

  it('removes trailing slashes', () => {
    expect(resolveSiteUrl({ APP_URL: 'https://app.example.com/' })).toBe('https://app.example.com');
    expect(resolveSiteUrl({ SITE_URL: 'https://site.example.com///' })).toBe(
      'https://site.example.com'
    );
  });
});
