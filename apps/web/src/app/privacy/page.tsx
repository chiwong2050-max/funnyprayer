import Link from 'next/link';
import { pageMetadata, urlFor, breadcrumbJsonLd } from '@/lib/site';
import { HEADING_FONT } from '@/lib/theme';

export const metadata = pageMetadata({
  title: 'Privacy — FunnyPrayer',
  description:
    'How FunnyPrayer handles your data, in plain English: what is stored on your device, what our server sees, cookies, advertising, and how to opt out.',
  url: urlFor('/privacy'),
});

export default function PrivacyPage() {
  const jsonLd = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Privacy', path: '/privacy' },
  ]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Privacy Policy</h1>
      <div className="space-y-4 text-[#3A2E2A] leading-relaxed">
        <p>
          FunnyPrayer keeps things simple, and so does our privacy approach. This page explains, in
          plain English, what is stored on your device, what our server sees, and how cookies and
          any advertising work here.
        </p>

        <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A] pt-2`}>
          What is stored on your device
        </h2>
        <p>
          When you tap &quot;Save&quot; on a prayer, the app creates a random device id and keeps it
          in your browser&apos;s local storage. That id, together with the list of prayers you saved,
          is what makes your saved list work when you come back. The id is random: we do not know who
          you are, and we do not ask for your name, address or phone number.
        </p>

        <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A] pt-2`}>
          What our server sees
        </h2>
        <p>
          When you save a prayer, our server stores the random device id and the prayer you saved, so
          that list can be shown again on that device. If you submit a prayer or send us a message
          through the contact or feedback form, we store what you typed (including an optional
          nickname or email) so a person can review it and reply if needed.
        </p>
        <p>
          Like almost every website, our hosting and network providers (for example Cloudflare) keep
          standard server logs — such as the pages requested, an approximate location, the browser
          type and the time of the request — for security and to keep the site running.
        </p>

        <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A] pt-2`}>
          Advertising and cookies
        </h2>
        <p>
          This site is free to use. To help keep it free, advertising may be shown. Here is how that
          works, and how you can control it.
        </p>
        <ol className="list-decimal space-y-3 pl-6">
          <li>
            <strong>Advertising.</strong> FunnyPrayer may show advertising, for example Google
            AdSense. Advertising is kept separate from the prayers, and advertisers do not write or
            change the words on this site.
          </li>
          <li>
            <strong>Third-party vendors and cookies.</strong> Third-party vendors, including Google,
            use cookies (and similar technologies) to serve ads based on a person&apos;s prior visits
            to this site or to other sites.
          </li>
          <li>
            <strong>Google&apos;s advertising cookies.</strong> Google&apos;s use of advertising
            cookies enables it and its partners to serve ads to you based on your visits to this site
            and/or to other sites on the Internet.
          </li>
          <li>
            <strong>Opting out of personalised advertising.</strong> You can opt out of personalised
            advertising by visiting Google Ads Settings at{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              https://adssettings.google.com
            </a>
            . You can also opt out of some third-party vendors&apos; use of cookies for personalised
            advertising at{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              https://www.aboutads.info/choices/
            </a>{' '}
            (
            <a
              href="https://optout.networkadvertising.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              https://optout.networkadvertising.org
            </a>{' '}
            also works). To learn more about how Google uses information from sites or apps that use
            its services, see{' '}
            <a
              href="https://policies.google.com/technologies/partner-sites"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              https://policies.google.com/technologies/partner-sites
            </a>
            .
          </li>
          <li>
            <strong>Your browser.</strong> You can also block or delete cookies in your browser
            settings. If you do, some features — such as the items you have saved — may work less
            well.
          </li>
          <li>
            <strong>Cookies and similar technologies.</strong> Here is what is used on this site:
            <ul className="list-disc space-y-2 pl-6 mt-2">
              <li>
                <strong>Saved settings and favourites.</strong> A random device id and your saved
                prayers are kept in your browser&apos;s local storage, on your own device. Clearing
                your browser data removes them.
              </li>
              <li>
                <strong>Analytics.</strong> The app itself does not load third-party analytics or
                tracking scripts.
              </li>
              <li>
                <strong>Advertising.</strong> Google and its advertising partners may set cookies or
                similar technologies on your device to measure and personalise advertising, as
                described in points 1 to 3 above.
              </li>
            </ul>
          </li>
          <li>
            <strong>Visitors in the EEA, UK and Switzerland.</strong> Where the law requires it,
            advertising and cookies are only used after you give your consent. You can accept,
            decline, or change your choices at any time.
          </li>
          <li>
            <strong>Contact.</strong> Questions about privacy or advertising? Email{' '}
            <a
              href="mailto:support@funnyprayer.com"
              className="text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              support@funnyprayer.com
            </a>{' '}
            or use the{' '}
            <Link
              href="/contact"
              className="text-[#2C6E9B] font-semibold underline underline-offset-4"
            >
              Contact page
            </Link>
            .
          </li>
        </ol>

        <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A] pt-2`}>
          Links to other sites
        </h2>
        <p>
          Some pages link to other websites — for example, our videos on YouTube. Once you follow a
          link, that site&apos;s own privacy policy applies, and this policy no longer covers it.
        </p>

        <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A] pt-2`}>Children</h2>
        <p>
          FunnyPrayer is written to be family-friendly and is safe to read together. We do not
          knowingly collect personal information from children. If you believe a child has sent us
          personal details, contact us and we will remove them.
        </p>

        <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A] pt-2`}>
          Deleting your data
        </h2>
        <p>
          Want a saved prayer removed? Unsave it on the device, or clear your browser data to remove
          the device id. Want a submission or message removed? Contact us and we will delete it.
        </p>

        <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A] pt-2`}>Contact</h2>
        <p>
          Email{' '}
          <a
            href="mailto:support@funnyprayer.com"
            className="text-[#2C6E9B] font-semibold underline underline-offset-4"
          >
            support@funnyprayer.com
          </a>{' '}
          or use the{' '}
          <Link
            href="/contact"
            className="text-[#2C6E9B] font-semibold underline underline-offset-4"
          >
            Contact page
          </Link>{' '}
          — a real person reads every message.
        </p>

        <p className="text-sm text-[#7A6A60]">Last updated: 13 December 2026.</p>
      </div>
    </div>
  );
}
