'use client';

import { useQuery } from '@tanstack/react-query';
import { SmileSaveButtons, PrayerShareCard } from '@/components/PrayerActions';
import { HEADING_FONT } from '@/lib/theme';

type DailyPrayer = {
  id: number;
  slug: string;
  title: string;
  body: string;
  category: string;
  author_display: string | null;
  thanks_count: number;
};

/**
 * Embeddable page: /embed
 * No header, no footer, no site chrome — designed to sit inside an iframe.
 */
export default function EmbedPage() {
  const daily = useQuery<DailyPrayer>({
    queryKey: ['daily'],
    queryFn: async () => {
      const res = await fetch('/api/daily');
      if (!res.ok) throw new Error("Could not load today's prayer");
      const data = await res.json();
      return data.prayer;
    },
  });

  const prayer = daily.data;

  return (
    <div className="p-4 md:p-6">
      {daily.isLoading ? (
        <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-6 text-center text-[#7A6A60]">
          Finding today&apos;s prayer...
        </div>
      ) : daily.isError || !prayer ? (
        <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-6 text-center">
          <p className="font-bold text-[#3A2E2A]">No prayer today yet.</p>
          <p className="text-[#7A6A60] text-sm mt-1">Please check back soon.</p>
        </div>
      ) : (
        <div className="rounded-3xl bg-white border-2 border-[#FFD54A] p-5 md:p-8 space-y-4">
          <div className="text-xs font-bold text-[#2C6E9B] uppercase tracking-wide">
            Today&apos;s prayer
          </div>
          <h1 className={`${HEADING_FONT} text-3xl md:text-4xl font-bold text-[#3A2E2A]`}>
            {prayer.title}
          </h1>
          <p className="text-base md:text-lg leading-relaxed text-[#3A2E2A] whitespace-pre-line">
            {prayer.body}
          </p>
          {prayer.author_display && (
            <p className="text-sm text-[#7A6A60]">— {prayer.author_display}</p>
          )}
          <SmileSaveButtons
            prayerId={prayer.id}
            slug={prayer.slug}
            thanksCount={prayer.thanks_count}
          />
          <PrayerShareCard
            title={prayer.title}
            body={prayer.body}
            category={prayer.category}
            author={prayer.author_display}
          />
          <p className="text-xs text-[#7A6A60] pt-2 border-t border-[#F0E4D3]">
            A little prayer, a little smile — from FunnyPrayer.
          </p>
        </div>
      )}
    </div>
  );
}
