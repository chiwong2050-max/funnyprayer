import { urlFor } from '@/lib/site';

export const dynamic = 'force-static';
export const revalidate = 3600;

// GET /llms.txt — a short, plain guide for AI crawlers.
export async function GET() {
  const text = `# FunnyPrayer

FunnyPrayer is a free, family-friendly site of short, funny, kind prayers. It is
for everyone, worldwide, and needs no account. There are no ads and no cost, and
nothing here mocks faith or anyone's beliefs.

## Main pages
- Today's prayer: ${urlFor('/today')}
- Browse prayers: ${urlFor('/prayers')}
- Categories: ${urlFor('/categories')}
- Daily archive: ${urlFor('/day-archive')}
- Videos: ${urlFor('/videos')}
- FAQ: ${urlFor('/faq')}
- About: ${urlFor('/about')}

## Feeds and sitemap
- RSS feed: ${urlFor('/feed.xml')}
- Sitemap: ${urlFor('/sitemap.xml')}
`;

  return new Response(text, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  });
}
