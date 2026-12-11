import sql from '@/app/api/utils/sql';
import { todayInTz } from '@/lib/prayers';
import { urlFor } from '@/lib/site';

export const dynamic = 'force-dynamic';

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// GET /feed.xml — RSS feed of daily prayers
export async function GET() {
  const today = todayInTz();
  const rows = await sql`
    SELECT s.date::text AS date, p.slug, p.title, p.body
    FROM daily_schedule s JOIN prayers p ON p.id = s.prayer_id
    WHERE s.date <= ${today} AND p.status = 'published'
    ORDER BY s.date DESC LIMIT 30`;

  const items = rows
    .map(
      (row: { date: string; slug: string; title: string; body: string }) => `
    <item>
      <title>${escapeXml(row.title)}</title>
      <link>${urlFor(`/day/${row.date}`)}</link>
      <guid isPermaLink="true">${urlFor(`/day/${row.date}`)}</guid>
      <pubDate>${new Date(`${row.date}T09:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeXml(row.body)}</description>
    </item>`
    )
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>FunnyPrayer — daily prayers</title>
    <link>${urlFor('/')}</link>
    <description>A little prayer, a little smile. Short, funny, kind prayers for real life.</description>
    <language>en</language>${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
