import { getPrayerBySlug, firstLine } from '@/lib/prayers';

export const dynamic = 'force-dynamic';

// GET /api/og/[slug] — a small cached OG preview image with the title and first line
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const prayer = await getPrayerBySlug(slug);

  if (!prayer) {
    return new Response('Not found', { status: 404 });
  }

  const image = renderOgSvg(prayer.title, firstLine(prayer.body));

  return new Response(image, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=86400, stale-while-revalidate=604800',
    },
  });
}

/** Lightweight SVG preview (small, cached) — title + first line on the FunnyPrayer cream/yellow look. */
function renderOgSvg(title: string, firstLineText: string): string {
  const escape = (text: string) =>
    text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const wrap = (text: string, maxChars: number, maxLines: number): string[] => {
    const words = text.split(/\s+/);
    const lines: string[] = [];
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (test.length > maxChars && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
      if (lines.length >= maxLines) break;
    }
    if (line && lines.length < maxLines) lines.push(line);
    if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
      lines[maxLines - 1] = `${lines[maxLines - 1].slice(0, maxChars - 3)}...`;
    }
    return lines;
  };

  const titleLines = wrap(title, 34, 2);
  const bodyLines = wrap(firstLineText, 44, 3);

  const titleSpans = titleLines
    .map(
      (line, i) =>
        `<text x="60" y="${200 + i * 62}" font-family="Georgia, serif" font-size="48" font-weight="bold" fill="#3A2E2A">${escape(line)}</text>`
    )
    .join('');

  const bodySpans = bodyLines
    .map(
      (line, i) =>
        `<text x="60" y="${360 + i * 44}" font-family="Georgia, serif" font-size="30" fill="#5A4A42">${escape(line)}</text>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#FFF9EE"/>
  <rect width="1200" height="110" fill="#FFD54A"/>
  <rect y="110" width="1200" height="10" fill="#F4795B"/>
  <text x="60" y="70" font-family="Georgia, serif" font-size="40" font-weight="bold" fill="#3A2E2A">FunnyPrayer</text>
  ${titleSpans}
  ${bodySpans}
  <text x="60" y="580" font-family="Georgia, serif" font-size="26" fill="#2C6E9B">A little prayer, a little smile</text>
</svg>`;
}
