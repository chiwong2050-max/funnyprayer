'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'funnyprayer_device_id';

/** A random id stored on this device, used to remember saved prayers. No accounts needed. */
export function useDeviceId(): string | null {
  const [deviceId, setDeviceId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let id = window.localStorage.getItem(STORAGE_KEY);
    if (!id) {
      id = `device-${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
      window.localStorage.setItem(STORAGE_KEY, id);
    }
    setDeviceId(id);
  }, []);

  return deviceId;
}
