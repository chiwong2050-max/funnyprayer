import type { ReactNode } from 'react';
import { pageMetadata, urlFor } from '@/lib/site';

export const metadata = pageMetadata({
  title: 'Report a problem — FunnyPrayer',
  description:
    'Report a prayer that is unkind or not family-friendly. A real person reviews every report.',
  url: urlFor('/report'),
});

export default function ReportLayout({ children }: { children: ReactNode }) {
  return children;
}
