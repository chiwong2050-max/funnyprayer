import Link from 'next/link';
import { getDailyArchive, groupDaysByMonth, prettyDate, prettyMonth } from '@/lib/prayers';
import { breadcrumbJsonLd, urlFor, pageMetadata } from '@/lib/site';
import { HEADING_FONT } from '@/lib/theme';

export const dynamic = 'force-dynamic';

export const metadata = pageMetadata({
  title: 'Daily archive — FunnyPrayer',
  description: "Every day's prayer, going back through the year.",
  url: urlFor('/day-archive'),
});

export default async function DayArchivePage() {
  // The same 365 days the sitemap lists, so no daily page is orphaned.
  const days = await getDailyArchive(365);
  const groups = groupDaysByMonth(days);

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
      <p className="text-[#7A6A60]">
        Every day&apos;s prayer in the archive, newest first. Each day has its own page.
      </p>
      {groups.map((group) => (
        <section key={group.month} className="space-y-2">
          <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A]`}>
            {prettyMonth(group.month)}
          </h2>
          {group.days.map((day) => (
            <Link
              key={day.date}
              href={`/day/${day.date}`}
              className="flex justify-between gap-4 rounded-2xl bg-white border-2 border-[#F0E4D3] p-4 hover:border-[#FFD54A]"
            >
              <span className="font-semibold text-[#3A2E2A]">{prettyDate(day.date)}</span>
              <span className="text-[#7A6A60] text-right">{day.title}</span>
            </Link>
          ))}
        </section>
      ))}
    </div>
  );
}
