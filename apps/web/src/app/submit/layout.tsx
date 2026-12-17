import type { ReactNode } from 'react';
import { urlFor } from '@/lib/site';

export const metadata = {
  title: 'Submit a prayer — FunnyPrayer',
  description:
    'Send your own short, funny, kind prayer. A real person reviews every submission before it appears.',
  alternates: { canonical: urlFor('/submit') },
};

export default function SubmitLayout({ children }: { children: ReactNode }) {
  return children;
}
