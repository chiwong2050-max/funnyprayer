import type { ReactNode } from 'react';
import { breadcrumbJsonLd, pageMetadata, urlFor } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Submit a prayer — FunnyPrayer',
  description:
    'Send your own short, funny, kind prayer. A real person reviews every submission before it appears.',
  url: urlFor('/submit'),
});

const jsonLd = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Submit a prayer', path: '/submit' },
]);

export default function SubmitLayout({ children }: { children: ReactNode }) {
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
