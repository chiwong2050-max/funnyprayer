import { pageMetadata, urlFor } from '@/lib/site';
import { HEADING_FONT } from '@/lib/theme';

const FAQS = [
  {
    q: 'Is this a real prayer app or a joke?',
    a: "Both, in the best way. The prayers are genuine — short, honest, and addressed to God — but written with warmth and humour about everyday life. We never mock faith or anyone's beliefs.",
  },
  {
    q: 'Do I need an account?',
    a: 'No. You can read, search, smile, and save prayers without signing in. Saved prayers are remembered on your device only.',
  },
  {
    q: "What does 'Made me smile' mean?",
    a: 'It is a small thank-you tap. The number next to it is the real count of taps from visitors — nothing is invented.',
  },
  {
    q: 'Can I send my own prayer?',
    a: 'Yes! Use the Submit a prayer page. A real person reviews every submission before it appears, to keep things funny and kind.',
  },
  {
    q: 'How is the daily prayer chosen?',
    a: 'Our small team schedules prayers in advance, one for each day of the year, so there is always something new.',
  },
  {
    q: 'Can I share prayers with friends?',
    a: "Absolutely. Every prayer has a 'Send to a friend' button that opens your phone's share sheet, with a copy-the-link fallback.",
  },
  {
    q: 'Does it cost anything?',
    a: 'No. FunnyPrayer is free, with no ads and no payments.',
  },
];

export const metadata = pageMetadata({
  title: 'FAQ — FunnyPrayer',
  description:
    'Answers to common questions about FunnyPrayer: accounts, saving prayers, submitting your own, and how the daily prayer is chosen.',
  url: urlFor('/faq'),
});

export default function FaqPage() {
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((faq) => ({
      '@type': 'Question',
      name: faq.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a,
      },
    })),
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>
        Frequently asked questions
      </h1>
      <div className="space-y-4">
        {FAQS.map((faq) => (
          <div key={faq.q} className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-5">
            <p className="font-bold text-[#3A2E2A]">{faq.q}</p>
            <p className="text-[#5A4A42] mt-2">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
