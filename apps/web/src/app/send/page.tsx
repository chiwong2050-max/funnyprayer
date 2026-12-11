'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PrayerShareCard } from '@/components/PrayerActions';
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

/** Send to a friend: builds a friendly message and uses the phone share sheet, with copy fallback. */
export default function SendPage() {
  const [friendName, setFriendName] = useState('');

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

  const share = async () => {
    if (!prayer) return;
    const greeting = friendName.trim() ? `Hi ${friendName.trim()}, ` : '';
    const text = `${greeting}this made me smile and I thought of you:\n\n${prayer.title}\n\n${prayer.body}\n\nFrom FunnyPrayer`;
    const url =
      typeof window !== 'undefined' ? `${window.location.origin}/prayer/${prayer.slug}` : '';
    if (navigator.share) {
      try {
        await navigator.share({ title: prayer.title, text, url });
        return;
      } catch {
        // user cancelled — do nothing
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        alert('Copied! Now paste it in a message to your friend.');
      } catch {
        alert('Could not copy automatically. Please copy the link: ' + url);
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Send to a friend</h1>
      <p className="text-[#7A6A60]">
        We build a friendly message with the prayer and a link. Your phone&apos;s share sheet does
        the rest — or we copy it for you.
      </p>

      {daily.isLoading ? (
        <p className="text-[#7A6A60]">Finding today&apos;s prayer...</p>
      ) : !prayer ? (
        <p className="text-red-600 font-semibold">
          No prayer available right now. Please try again soon.
        </p>
      ) : (
        <div className="space-y-4">
          <div>
            <label htmlFor="friend" className="font-bold text-[#3A2E2A] block mb-1">
              Friend&apos;s name <span className="font-normal text-[#7A6A60]">(optional)</span>
            </label>
            <Input
              id="friend"
              value={friendName}
              onChange={(e) => setFriendName(e.target.value)}
              placeholder="e.g. Sam"
              className="rounded-xl border-2 border-[#F0E4D3]"
            />
          </div>

          <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-6 space-y-4">
            <p className="text-sm text-[#7A6A60] font-semibold">The message:</p>
            <p className="whitespace-pre-line text-[#3A2E2A]">
              {friendName.trim() ? `Hi ${friendName.trim()}, ` : 'Hi, '}
              this made me smile and I thought of you:
            </p>
            <h2 className={`${HEADING_FONT} text-2xl font-bold`}>{prayer.title}</h2>
            <p className="whitespace-pre-line">{prayer.body}</p>
          </div>

          <Button
            onClick={share}
            className="rounded-full bg-[#F4795B] hover:bg-[#D95A3C] text-white font-bold px-8"
          >
            Share with a friend
          </Button>

          <PrayerShareCard
            title={prayer.title}
            body={prayer.body}
            category={prayer.category}
            author={prayer.author_display}
          />
        </div>
      )}
    </div>
  );
}
