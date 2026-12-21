import Link from 'next/link';
import { breadcrumbJsonLd, pageMetadata, urlFor } from '@/lib/site';
import { HEADING_FONT } from '@/lib/theme';

export const metadata = pageMetadata({
  title: 'About — FunnyPrayer',
  description:
    'What FunnyPrayer is: short, funny, kind prayers for everyday life, made for everyone, everywhere, and free to read.',
  url: urlFor('/about'),
});

export default function AboutPage() {
  const jsonLd = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
  ]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>About FunnyPrayer</h1>
      <div className="space-y-4 text-[#3A2E2A] leading-relaxed">
        <p>
          FunnyPrayer is a small collection of short prayers written with humour and kindness — a
          prayer for patience with the wifi, a prayer of thanks for a good coffee, a prayer for a
          friend having a hard day.
        </p>
        <p>
          We believe prayer and laughter belong together. Nothing here mocks God, faith, or
          anyone&apos;s beliefs. Every prayer is written to be warm, family-friendly, and honest
          about real life.
        </p>
        <p>
          The prayers come from our small team and from visitors like you. Visitor prayers are
          reviewed by a person before they appear.
        </p>
        <p>
          There are no accounts, no ads, and no cost. Just a little prayer and a little smile, every
          day.
        </p>
      </div>
      <Link
        href="/"
        className="inline-block text-[#2C6E9B] font-semibold underline underline-offset-4"
      >
        Read today&apos;s prayer
      </Link>
    </div>
  );
}
