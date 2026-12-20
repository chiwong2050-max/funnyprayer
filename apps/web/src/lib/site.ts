import type { Metadata } from 'next';

/**
 * The site's public address. The domain may not be registered yet, so it comes
 * from the environment: APP_URL first, then SITE_URL, then a built-in default.
 * This is the only place the default address appears.
 */
const DEFAULT_SITE_URL = 'https://funnyprayer.app';

/** Resolves the site address from env values, without a trailing slash. */
export const resolveSiteUrl = (env: Record<string, string | undefined>): string =>
  (env.APP_URL || env.SITE_URL || DEFAULT_SITE_URL).replace(/\/+$/, '');

export const SITE_URL = resolveSiteUrl(process.env);

/** An absolute URL for a path on this site. `urlFor('/')` returns the address itself. */
export const urlFor = (path = '/'): string => {
  if (!path || path === '/') {
    return SITE_URL;
  }
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
};

/** An existing FunnyPrayer image, used for link previews when a page has no image of its own. */
export const DEFAULT_SHARE_IMAGE = urlFor('/cards/view/xmas-fp-001-a-prayer-for-the-turkey.webp');

/** Alt text for the default share image, so link previews stay accessible. */
export const DEFAULT_SHARE_IMAGE_ALT =
  'FunnyPrayer prayer card: a short, funny, kind prayer with a warm smile';

/** One step in a BreadcrumbList: a visible name and the path it links to. */
export type Breadcrumb = { name: string; path: string };

/** BreadcrumbList JSON-LD for a page. Pass the trail from home to the current page. */
export const breadcrumbJsonLd = (crumbs: Breadcrumb[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.name,
    item: urlFor(crumb.path),
  })),
});

/** ItemList JSON-LD for a list of named links, such as prayers or categories. */
export const itemListJsonLd = (items: { name: string; url: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    url: item.url,
  })),
});

/**
 * Metadata for one public page: title, description, canonical, Open Graph and
 * Twitter tags. Next.js renders these into the server HTML, so shared links show
 * a title, description and image on Facebook, Pinterest, X, WhatsApp and Messenger.
 */
export const pageMetadata = ({
  title,
  description,
  url,
  image = DEFAULT_SHARE_IMAGE,
  imageAlt = DEFAULT_SHARE_IMAGE_ALT,
  type = 'website',
}: {
  title: string;
  description: string;
  url: string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
}): Metadata => ({
  title,
  description,
  alternates: { canonical: url },
  openGraph: {
    title,
    description,
    url,
    siteName: 'FunnyPrayer',
    type,
    images: [{ url: image, alt: imageAlt }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description,
    images: [{ url: image, alt: imageAlt }],
  },
});
