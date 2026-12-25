'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSavedPrayers } from '@/utils/useSavedPrayers';
import { useDailyStreak } from '@/utils/useSavedPrayers';

/** "Save today's prayer" — remembered on this device, no account needed. */
export function SaveTodayButton({ prayerId }: { prayerId: number }) {
  const { isSaved, toggleSave } = useSavedPrayers();
  const { streak, updateStreak } = useDailyStreak();
  const saved = isSaved(prayerId);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await toggleSave(prayerId);
      updateStreak(prayerId);
      if (!saved) {
        toast.success('Saved! Find it any time under Saved prayers.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      onClick={save}
      disabled={busy}
      variant="outline"
      className="rounded-full border-2 border-[#F4795B] text-[#D95A3C] hover:bg-[#FDEEE9] font-bold min-h-[44px] min-w-[44px]"
      data-growth="growth-theme-2"
      aria-pressed={saved}
      aria-label={saved ? 'Saved on this device' : 'Save today\'s prayer'}
    >
      {saved ? (
        <>
          <BookmarkCheck className="w-4 h-4 mr-2" />
          <span className="sr-only">Saved on this device</span>
        </>
      ) : (
        <Bookmark className="w-4 h-4 mr-2" />
      )}
      {saved ? ('Saved on this device') : ('Save today\'s prayer')}
    </Button>
  );
}