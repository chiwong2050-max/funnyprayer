import type { ReactNode } from 'react';
import { urlFor } from '@/lib/site';

export const metadata = {
  title: 'Send to a friend — FunnyPrayer',
  description:
    "Send today's prayer to a friend with a friendly message and a link, using your phone's share sheet.",
  alternates: { canonical: urlFor('/send') },
};

export default function SendLayout({ children }: { children: ReactNode }) {
  return children;
}
