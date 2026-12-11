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

/** Saved prayers, remembered on this device (localStorage + a server copy). */
export function useSavedPrayers() {
  const deviceId = useDeviceId();
  const [savedIds, setSavedIds] = useState<number[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setSavedIds(readSavedIds());
    setLoaded(true);
  }, []);

  const isSaved = (prayerId: number) => savedIds.includes(prayerId);

  const toggleSave = async (prayerId: number) => {
    const saved = savedIds.includes(prayerId);
    const next = saved ? savedIds.filter((id) => id !== prayerId) : [...savedIds, prayerId];
    setSavedIds(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
    if (deviceId) {
      try {
        await fetch('/api/saved', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ deviceId, prayerId, action: saved ? 'remove' : 'save' }),
        });
      } catch (error) {
        console.error('Could not sync saved prayer', error);
      }
    }
  };

  return { savedIds, isSaved, toggleSave, loaded, deviceId };
}
