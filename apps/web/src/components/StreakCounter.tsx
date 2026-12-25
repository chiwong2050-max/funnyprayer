'use client';

import { useDailyStreak } from '@/utils/useSavedPrayers';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCcw } from 'lucide-react';

/** Gentle daily prayer streak counter — localStorage only. */
export function StreakCounter() {
  const { streak, updateStreak } = useDailyStreak();
  const [lastSaveDate, setLastSaveDate] = useState<string>('');

  // Derive a human-readable last save date from the streak data
  useEffect(() => {
    if (streak.currentStreak === 0 && streak.totalSaves === 0) {
      setLastSaveDate('');
      return;
    }
    // We'll show "today" if streak > 0, otherwise derive from data
    setLastSaveDate(new Date().toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }));
  }, [streak.currentStreak, streak.totalSaves]);

  return (
    <div className="space-y-2">
      {streak.currentStreak > 0 && (
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-[#3A2E2A]">
            Day{streak.currentStreak > 1 ? 's' : ''} {streak.currentStreak}
          </span>
          <span className="text-xs text-[#7A6A60]">
            • {lastSaveDate}
          </span>
        </div>
      )}
      {streak.totalSaves > 0 && streak.currentStreak === 0 && (
        <p className="text-xs text-[#7A6A60]">
          Keep going! Save a prayer today to start your streak.
        </p>
      )}
      {/* Refresh button to reset streak locally (for testing) */}
      {/* Hide in production by not rendering this, or protect it */}
      {/* <Button
        size="icon"
        variant="ghost"
        className="p-1"
        aria-label="Reset streak"
      >
        <RefreshCcw className="w-4 h-4" />
      </Button> */}
    </div>
  );
}