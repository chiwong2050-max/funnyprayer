'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { HEADING_FONT } from '@/lib/theme';

const REASONS = [
  'Unkind or hurtful',
  'Not family-friendly',
  'Disrespectful to faith',
  'Something else',
];

export default function ReportPage() {
  const [reason, setReason] = useState(REASONS[0]);
  const [note, setNote] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Recent prayers so the visitor can pick the one they are reporting
  const recent = useQuery<{ prayers: { id: number; slug: string; title: string }[] }>({
    queryKey: ['recent-prayers'],
    queryFn: async () => {
      const res = await fetch('/api/prayers?perPage=8');
      if (!res.ok) throw new Error('Could not load prayers');
      return res.json();
    },
  });

  const [prayerId, setPrayerId] = useState<number | null>(null);

  const send = async () => {
    setSending(true);
    setError(null);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prayerId, reason, note, website }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not send your report');
      }
      setSent(true);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : 'Could not send your report. Please try again.'
      );
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center space-y-4">
        <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>
          Thank you for telling us.
        </h1>
        <p className="text-lg text-[#5A4A42]">
          Your report is with the team and a real person will look at it. We keep FunnyPrayer kind
          and safe together.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Report a problem</h1>
      <p className="text-[#7A6A60]">
        Something on the page not right? A prayer that misses the funny-but-kind mark? Tell us and
        we will look.
      </p>

      <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-6 space-y-4">
        <div>
          <label htmlFor="prayer" className="font-bold text-[#3A2E2A] block mb-1">
            Which prayer?
          </label>
          <select
            id="prayer"
            value={prayerId ?? ''}
            onChange={(e) => setPrayerId(e.target.value ? parseInt(e.target.value, 10) : null)}
            className="w-full rounded-xl border-2 border-[#F0E4D3] bg-white px-3 py-2"
          >
            <option value="">Pick a prayer...</option>
            {(recent.data?.prayers || []).map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="reason" className="font-bold text-[#3A2E2A] block mb-1">
            What is wrong?
          </label>
          <select
            id="reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full rounded-xl border-2 border-[#F0E4D3] bg-white px-3 py-2"
          >
            {REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="note" className="font-bold text-[#3A2E2A] block mb-1">
            Anything else? (optional)
          </label>
          <Textarea
            id="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            maxLength={1000}
            className="rounded-xl border-2 border-[#F0E4D3]"
          />
        </div>
        {/* Honeypot */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
        />
        {error && <p className="text-sm text-red-600 font-semibold">{error}</p>}
        <Button
          onClick={send}
          disabled={sending || !prayerId}
          className="rounded-full bg-[#F4795B] hover:bg-[#D95A3C] text-white font-bold px-8"
        >
          {sending ? 'Sending...' : 'Send report'}
        </Button>
      </div>
    </div>
  );
}
