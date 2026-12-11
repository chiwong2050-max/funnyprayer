'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SmileSaveButtons } from '@/components/PrayerActions';
import { HEADING_FONT } from '@/lib/theme';

type Category = { slug: string; name: string; emoji: string };
type SavedPrayer = {
  id: number;
  slug: string;
  title: string;
  body: string;
  category: string;
  author_display: string | null;
  thanks_count: number;
};

export default function SavedPage() {
  const [deviceId, setDeviceId] = useState<string | null>(null);

  // deviceId lives in localStorage, so read it after mount
  useEffect(() => {
    setDeviceId(window.localStorage.getItem('funnyprayer_device_id'));
  }, []);

  const saved = useQuery<SavedPrayer[]>({
    queryKey: ['saved', deviceId],
    queryFn: async () => {
      const res = await fetch(`/api/saved?deviceId=${deviceId}`);
      if (!res.ok) throw new Error('Could not load saved prayers');
      const data = await res.json();
      return data.prayers;
    },
    enabled: !!deviceId,
  });

  const categories = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories');
      if (!res.ok) throw new Error('Could not load categories');
      const data = await res.json();
      return data.categories;
    },
  });

  const categoryName = (slug: string) => {
    const match = categories.data?.find((c) => c.slug === slug);
    return match ? match.name : slug;
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Saved prayers</h1>
      <p className="text-[#7A6A60]">Prayers you saved on this device. No account needed.</p>

      {!deviceId || saved.isLoading ? (
        <p className="text-[#7A6A60]">Loading your saved prayers...</p>
      ) : saved.isError ? (
        <p className="text-red-600 font-semibold">
          Could not load saved prayers. Please refresh the page.
        </p>
      ) : saved.data!.length === 0 ? (
        <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-8 text-center space-y-3">
          <p className="font-bold text-[#3A2E2A]">Nothing saved yet.</p>
          <p className="text-[#7A6A60]">
            Tap &quot;Save&quot; on any prayer and it will wait for you here.
          </p>
          <Link href="/prayers">
            <Button className="rounded-full bg-[#F4795B] hover:bg-[#D95A3C] text-white font-bold">
              Browse prayers
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {saved.data!.map((prayer) => (
            <div
              key={prayer.id}
              className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-5 space-y-3"
            >
              <span className="text-sm font-bold text-[#2C6E9B]">
                {categoryName(prayer.category)}
              </span>
              <Link href={`/prayer/${prayer.slug}`}>
                <h2
                  className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A] hover:text-[#D95A3C]`}
                >
                  {prayer.title}
                </h2>
              </Link>
              <p className="text-[#5A4A42]">{prayer.body}</p>
              <SmileSaveButtons
                prayerId={prayer.id}
                slug={prayer.slug}
                thanksCount={prayer.thanks_count}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
