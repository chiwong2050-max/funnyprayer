import Link from 'next/link';
import { sql } from '@/app/api/utils/sql';
import { todayInTz, prettyDate } from '@/lib/prayers';
import { breadcrumbJsonLd, urlFor, pageMetadata } from '@/lib/site';
import { HEADING_FONT } from '@/lib/theme';

export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  title: 'Daily archive — FunnyPrayer',
  description: "Every day's prayer, going back through the year.",
  url: urlFor('/day-archive'),
});

export default async function DayArchivePage() {
  const today = todayInTz();
  const rows = await sql`
    SELECT s.date::text AS date, p.slug, p.title
    FROM daily_schedule s JOIN prayers p ON p.id = s.prayer_id
    WHERE s.date <= ${today} AND p.status = 'published'
    ORDER BY s.date DESC LIMIT 60`;

  const jsonLd = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Daily archive', path: '/day-archive' },
  ]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Daily archive</h1>
      <p className="text-[#7A6A60]">The last 60 days of prayers. Each day has its own page.</p>
      <div className="space-y-2">
        {(rows as { date: string; slug: string; title: string }[]).map((row) => (
          <Link
            key={row.date}
            href={`/day/${row.date}`}
            className="flex justify-between gap-4 rounded-2xl bg-white border-2 border-[#F0E4D3] p-4 hover:border-[#FFD54A]"
          >
            <span className="font-semibold text-[#3A2E2A]">{prettyDate(row.date)}</span>
            <span className="text-[#7A6A60] text-right">{row.title}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
