'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Shuffle } from 'lucide-react';

/** "Read another random one" — jumps to a random published prayer. */
export function RandomPrayerButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const go = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/prayers/random');
      if (!res.ok) throw new Error('Could not find a random prayer');
      const data = await res.json();
      router.push(`/prayer/${data.prayer.slug}`);
    } catch (error) {
      console.error(error);
      setBusy(false);
    }
  };

  return (
    <Button
      onClick={go}
      disabled={busy}
      variant="outline"
      className="rounded-full border-2 border-[#4FA3D9] text-[#2C6E9B] hover:bg-[#EAF4FB] font-bold"
    >
      <Shuffle className="w-4 h-4 mr-2" />
      {busy ? 'Picking one...' : 'Read another random one'}
    </Button>
  );
}
