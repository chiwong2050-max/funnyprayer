import type { ReactNode } from 'react';
import { breadcrumbJsonLd, urlFor } from '@/lib/site';

export const metadata = {
  title: 'Search — FunnyPrayer',
  description:
    'Search FunnyPrayer for short, funny, kind prayers by word — wifi, coffee, patience and more.',
  alternates: { canonical: urlFor('/search') },
};

const jsonLd = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Search', path: '/search' },
]);

export default function SearchLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
