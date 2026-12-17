import type { ReactNode } from 'react';
import { urlFor } from '@/lib/site';

export const metadata = {
  title: 'Contact — FunnyPrayer',
  description:
    'Contact the FunnyPrayer team with a question, a kind word, or an idea for a prayer. A real person reads every message.',
  alternates: { canonical: urlFor('/contact') },
};

export default function ContactLayout({ children }: { children: ReactNode }) {
  return children;
}
