import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import './global.css';
import { Providers } from './providers';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SITE_URL, urlFor, pageMetadata } from '@/lib/site';
import { getSisterApps } from '@/lib/network-feed';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: '/favicon.png',
    apple: '/apple-touch-icon.png',
  },
  ...pageMetadata({
    title: 'FunnyPrayer — A little prayer, a little smile',
    description:
      'Short, funny, kind prayers to share. A warm, family-friendly prayer app for people who enjoy a smile and a moment of prayer.',
    url: urlFor('/'),
  }),
};

export const viewport: Viewport = {
  themeColor: '#FFF9EE',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Same-topic sister apps from the daily funnel feed, resolved on the server
  // (cached in memory) so the footer renders plain links with no client fetch.
  const sisterApps = await getSisterApps();
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css"
        />
      </head>
      <body className="bg-[#FFF9EE] text-[#3A2E2A] font-nunito" data-growth="growth-theme-5">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#FFD54A] focus:px-4 focus:py-2 focus:font-bold focus:text-[#3A2E2A] focus:shadow-lg"
        >
          Skip to content
        </a>
        <Providers>
          <div className="min-h-screen flex flex-col">
            <SiteHeader />
            <main id="main" tabIndex={-1} className="flex-1">
              {children}
            </main>
            <SiteFooter sisterApps={sisterApps} />
          </div>
        </Providers>
      </body>
    </html>
  );
}
