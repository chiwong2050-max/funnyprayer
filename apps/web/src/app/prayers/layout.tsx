import type { ReactNode } from 'react';
import { pageMetadata, urlFor } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Browse prayers — FunnyPrayer',
  description:
    'Browse short, funny, kind prayers. Search, sort and filter by mood, with a clear Search button.',
  url: urlFor('/prayers'),
});

export default function PrayersLayout({ children }: { children: ReactNode }) {
  return children;
}
