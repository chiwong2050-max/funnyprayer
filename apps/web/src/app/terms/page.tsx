import { pageMetadata, urlFor, breadcrumbJsonLd } from '@/lib/site';
import { HEADING_FONT } from '@/lib/theme';

export const metadata = pageMetadata({
  title: 'Terms — FunnyPrayer',
  description:
    'The simple terms for using FunnyPrayer, covering submissions, the kindness rule, and warranties.',
  url: urlFor('/terms'),
});

export default function TermsPage() {
  const jsonLd = breadcrumbJsonLd([
    { name: 'Home', path: '/' },
    { name: 'Terms', path: '/terms' },
  ]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Terms of Use</h1>
      <div className="space-y-4 text-[#3A2E2A] leading-relaxed">
        <p>Welcome to FunnyPrayer. By using this app you agree to these simple terms.</p>
        <p>
          <strong>What this is.</strong> FunnyPrayer shares short prayers written with humour and
          kindness. The content is offered for personal, non-commercial use. We make no claims about
          outcomes of any prayer.
        </p>
        <p>
          <strong>Your submissions.</strong> If you submit a prayer, you confirm it is your own
          work, that it is funny but kind, and that it contains no names of real people or hurtful
          material. Submissions are reviewed before publishing and may be edited or declined. By
          submitting, you give us permission to display your prayer (with or without your nickname)
          in the app.
        </p>
        <p>
          <strong>Kindness rule.</strong> Content that is rude, crude, hateful, or disrespectful of
          God, faith, or any person or belief will be removed.
        </p>
        <p>
          <strong>No warranty.</strong> The app is provided as is, without warranties of any kind.
          We aim for it to work well, but we do not guarantee uninterrupted availability.
        </p>
        <p>
          <strong>Liability.</strong> To the fullest extent permitted by law, we are not liable for
          any loss or damage arising from your use of the app.
        </p>
        <p>
          <strong>Contact.</strong> Questions about these terms? Use the &quot;Report a problem /
          Suggest an idea&quot; form at the bottom of any page.
        </p>
      </div>
    </div>
  );
}
