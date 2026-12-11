import { HEADING_FONT } from '@/lib/theme';

export const metadata = {
  title: 'Privacy — FunnyPrayer',
  description:
    'How FunnyPrayer handles your data: device-only saves, no accounts, no ads, and no selling of data.',
};

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Privacy Policy</h1>
      <div className="space-y-4 text-[#3A2E2A] leading-relaxed">
        <p>FunnyPrayer keeps things simple, and so does our privacy approach.</p>
        <p>
          <strong>What we store.</strong> When you tap &quot;Save&quot; on a prayer, we store a
          random device id and the saved prayer so the list works when you return. We do not know
          who you are.
        </p>
        <p>
          <strong>Submissions and messages.</strong> If you submit a prayer or send feedback, we
          store what you typed (including an optional nickname or email) so a person can review it
          and reply if needed.
        </p>
        <p>
          <strong>What we do not do.</strong> We do not require accounts, we do not sell data, we do
          not run advertising, and we do not track you across other websites.
        </p>
        <p>
          <strong>Deleting your data.</strong> Want a saved prayer removed? Unsave it on the device.
          Want a submission or message removed? Contact us via the &quot;Report a problem / Suggest
          an idea&quot; form and we will delete it.
        </p>
        <p>
          <strong>Questions.</strong> Use the form at the bottom of any page — a real person reads
          it.
        </p>
      </div>
    </div>
  );
}
