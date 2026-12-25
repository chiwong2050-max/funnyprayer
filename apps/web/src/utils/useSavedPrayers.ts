'use client';

import { useEffect, useState } from 'react';
import { useDeviceId } from '@/utils/useDeviceId';

const STORAGE_KEY = 'funnyprayer_saved_ids';

function readSavedIds(): number[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(window.localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveSavedIds(ids: number[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // private mode or quota exceeded — silently keep going
  }
}

/** Saved prayers, remembered on this device (localStorage only). No server sync by default. */
export function useSavedPrayers() {
  const [savedIds, setSavedIds] = useState<number[]>(() => readSavedIds());
  const [loaded, setLoaded] = useState(true);

  const isSaved = (prayerId: number) => savedIds.includes(prayerId);

  const toggleSave = (prayerId: number) => {
    const saved = savedIds.includes(prayerId);
    const next = saved ? savedIds.filter((id) => id !== prayerId) : [...savedIds, prayerId];
    setSavedIds(next);
    saveSavedIds(next);
  };

  return { savedIds, isSaved, toggleSave, loaded };
}

/** Daily prayer streak counter — stored ONLY in browser localStorage.
 *  Tracks: lastSaveDate (yyyy-mm-dd), currentStreak, totalSaves.
 *  Gentle: resets after 1 day gap, does not punish missing a day. */
export function useDailyStreak() {
  const STORAGE_KEY = 'funnyprayer_daily_streak';

  function readStreak() {
    if (typeof window === 'undefined') return { lastSaveDate: '', currentStreak: 0, totalSaves: 0 };
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return { lastSaveDate: '', currentStreak: 0, totalSaves: 0 };
      return JSON.parse(raw);
    } catch {
      return { lastSaveDate: '', currentStreak: 0, totalSaves: 0 };
    }
  }

  function writeStreak(streak: { lastSaveDate: string; currentStreak: number; totalSaves: number }) {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(streak));
    } catch {
      // private mode or quota exceeded — silently keep going
    }
  }

  const [streak, setStreak] = useState<{
    lastSaveDate: string;
    currentStreak: number;
    totalSaves: number;
  }>(() => readStreak());

  const updateStreak = (prayerId: number) => {
    const { lastSaveDate, currentStreak, totalSaves } = streak;
    const today = new Date().toISOString().split('T')[0]; // yyyy-mm-dd

    let newStreak: number;
    let newTotal = totalSaves + 1;

    if (lastSaveDate === today) {
      // Already saved today — don't increase streak or total
      newStreak = currentStreak;
      newTotal = totalSaves;
    } else if (
      lastSaveDate &&
      new Date(lastSaveDate).getTime() >= new Date(today).getTime() - 24 * 60 * 60 * 1000
    ) {
      // Saved yesterday or same period — streak continues
      newStreak = currentStreak + 1;
    } else {
      // Gap of 2+ days — streak resets to 1
      newStreak = 1;
    }

    const newData = {
      lastSaveDate: today,
      currentStreak: newStreak,
      totalSaves: newTotal,
    };
    writeStreak(newData);
    setStreak(newData);
  };

  return { streak, updateStreak };
}