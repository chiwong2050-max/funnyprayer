import type { ReactNode } from 'react';
import { urlFor } from '@/lib/site';

export const metadata = {
  title: 'Saved prayers — FunnyPrayer',
  description: 'Your saved prayers, remembered on this device. No account needed.',
  alternates: { canonical: urlFor('/saved') },
};

export default function SavedLayout({ children }: { children: ReactNode }) {
  return children;
}
