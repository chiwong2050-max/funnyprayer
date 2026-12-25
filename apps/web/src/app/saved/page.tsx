'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { SmileSaveButtons } from '@/components/PrayerActions';
import { StreakCounter } from '@/components/StreakCounter';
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

  // Load saved prayers from localStorage as primary source
  const [localSaved, setLocalSaved] = useState<SavedPrayer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const ids = JSON.parse(localStorage.getItem('funnyprayer_saved_ids') || '[]');
      // If we have IDs, load the prayer details from the server
      if (ids.length > 0 && deviceId) {
        fetch(`/api/saved?deviceId=${deviceId}`)
          .then((res) => res.json())
          .then((data) => {
            setLocalSaved(data.prayers || []);
            setLoading(false);
          });
      } else if (ids.length > 0) {
        // Fallback: try to get prayers without deviceId
        fetch('/api/saved')
          .then((res) => res.json())
          .then((data) => {
            setLocalSaved(data.prayers || []);
            setLoading(false);
          });
      } else {
        setLoading(false);
      }
    } catch {
      // localStorage access failed (private mode) — keep empty state
      setLoading(false);
    }
  }, [deviceId]);

  // Load categories for category name lookup
  const [categories, setCategories] = useState<Category[]>([]);
  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => setCategories(data.categories || []))
      .catch(() => setCategories([]));
  }, []);

  const categoryName = (slug: string) => {
    const match = categories.find((c) => c.slug === slug);
    return match ? match.name : slug;
  };

  // Clear all saved prayers from localStorage
  const clearAllSaved = () => {
    try {
      localStorage.removeItem('funnyprayer_saved_ids');
      setLocalSaved([]);
    } catch {
      // private mode — silently keep going
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Saved prayers</h1>
      <p className="text-[#7A6A60]">
        Saved on this device{' '}
        <span className="font-semibold text-[#D95A3C]" data-growth="growth-theme-2">
          (nothing is stored on a server)
        </span>
      </p>
      {localSaved.length > 0 && (
        <p className="text-xs text-[#7A6A60] mt-1" data-growth="growth-theme-2">
          Tap the button below each prayer to remove it.
        </p>
      )}

      {/* Streak counter — gentle return-visit hook */}
      <StreakCounter />

      {/* Clear all button — appears when there are saved items */}
      {localSaved.length > 0 && (
        <Button
          onClick={clearAllSaved}
          className="w-full rounded-full bg-[#FDEEE9] hover:bg-[#F4795B] text-[#D95A3C] font-bold text-sm py-2 mt-2"
          data-growth="growth-theme-2"
        >
          Remove all from this device
        </Button>
      )}

      {loading ? (
        <p className="text-[#7A6A60]">Loading your saved prayers...</p>
      ) : localSaved.length === 0 ? (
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
          {localSaved.map((prayer) => (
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