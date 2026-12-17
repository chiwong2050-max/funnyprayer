import type { ReactNode } from 'react';
import { urlFor } from '@/lib/site';

export const metadata = {
  title: 'Browse prayers — FunnyPrayer',
  description:
    'Browse short, funny, kind prayers. Search, sort and filter by mood, with a clear Search button.',
  alternates: { canonical: urlFor('/prayers') },
};

export default function PrayersLayout({ children }: { children: ReactNode }) {
  return children;
}
