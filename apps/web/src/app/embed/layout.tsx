import type { ReactNode } from 'react';

export const metadata = {
  title: 'Embed — FunnyPrayer',
  description: "An embeddable page showing today's prayer, made to sit inside an iframe.",
};

export default function EmbedLayout({ children }: { children: ReactNode }) {
  return children;
}
