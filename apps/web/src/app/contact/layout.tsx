import type { ReactNode } from 'react';
import { pageMetadata, urlFor } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Contact — FunnyPrayer',
  description:
    'Contact the FunnyPrayer team with a question, a kind word, or an idea for a prayer. A real person reads every message.',
  url: urlFor('/contact'),
});

export default function ContactLayout({ children }: { children: ReactNode }) {
  return children;
}
