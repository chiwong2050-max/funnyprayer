import type { ReactNode } from 'react';
import { pageMetadata, urlFor } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Funny Prayers Online — Read, Search & Share | FunnyPrayer',
  description:
    'Read funny prayers online: short, kind prayers about wifi, coffee, Mondays and family life. Search, sort, smile and share. Free to read, no account needed.',
  url: urlFor('/prayers'),
});

export default function PrayersLayout({ children }: { children: ReactNode }) {
  return children;
}
