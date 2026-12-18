import type { ReactNode } from 'react';
import { pageMetadata, urlFor } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Saved prayers — FunnyPrayer',
  description: 'Your saved prayers, remembered on this device. No account needed.',
  url: urlFor('/saved'),
});

export default function SavedLayout({ children }: { children: ReactNode }) {
  return children;
}
