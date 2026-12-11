'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Bookmark, BookmarkCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSavedPrayers } from '@/utils/useSavedPrayers';

/** "Save today's prayer" — remembered on this device, no account needed. */
export function SaveTodayButton({ prayerId }: { prayerId: number }) {
  const { isSaved, toggleSave } = useSavedPrayers();
  const [busy, setBusy] = useState(false);
  const saved = isSaved(prayerId);

  const save = async () => {
    setBusy(true);
    try {
      await toggleSave(prayerId);
      if (!saved) toast.success('Saved! Find it any time under Saved prayers.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      onClick={save}
      disabled={busy}
      variant="outline"
      className="rounded-full border-2 border-[#F4795B] text-[#D95A3C] hover:bg-[#FDEEE9] font-bold"
    >
      {saved ? <BookmarkCheck className="w-4 h-4 mr-2" /> : <Bookmark className="w-4 h-4 mr-2" />}
      {saved ? 'Saved on this device' : "Save today's prayer"}
    </Button>
  );
}
