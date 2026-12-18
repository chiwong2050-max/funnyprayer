import type { ReactNode } from 'react';
import { pageMetadata, urlFor } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Submit a prayer — FunnyPrayer',
  description:
    'Send your own short, funny, kind prayer. A real person reviews every submission before it appears.',
  url: urlFor('/submit'),
});

export default function SubmitLayout({ children }: { children: ReactNode }) {
  return children;
}
