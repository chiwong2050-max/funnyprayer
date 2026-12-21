import type { ReactNode } from 'react';
import { breadcrumbJsonLd, pageMetadata, urlFor } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Contact — FunnyPrayer',
  description:
    'Contact the FunnyPrayer team with a question, a kind word, or an idea for a prayer. A real person reads every message.',
  url: urlFor('/contact'),
});

const jsonLd = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Contact', path: '/contact' },
]);

export default function ContactLayout({ children }: { children: ReactNode }) {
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
