/**
 * The site's public address. The domain may not be registered yet, so it comes
 * from the environment: APP_URL first, then SITE_URL, then a built-in default.
 * This is the only place the default address appears.
 */
const DEFAULT_SITE_URL = 'https://funnyprayer.app';

/** Resolves the site address from env values, without a trailing slash. */
export const resolveSiteUrl = (env: {
  APP_URL?: string | undefined;
  SITE_URL?: string | undefined;
}): string => (env.APP_URL || env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');

export const SITE_URL = resolveSiteUrl(process.env);

/** An absolute URL for a path on this site. `urlFor('/')` returns the address itself. */
export const urlFor = (path = '/'): string => {
  if (!path || path === '/') {
    return SITE_URL;
  }
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
};
