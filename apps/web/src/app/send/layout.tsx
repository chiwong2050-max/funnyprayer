import type { ReactNode } from 'react';
import { pageMetadata, urlFor } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Send to a friend — FunnyPrayer',
  description:
    "Send today's prayer to a friend with a friendly message and a link, using your phone's share sheet.",
  url: urlFor('/send'),
});

export default function SendLayout({ children }: { children: ReactNode }) {
  return children;
}
