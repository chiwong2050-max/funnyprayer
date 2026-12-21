'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2 } from 'lucide-react';
import { HEADING_FONT } from '@/lib/theme';

export default function ContactPage() {
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const send = async () => {
    setSending(true);
    setError(null);
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'idea', message, email, page: '/contact', website }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not send your message');
      }
      setSent(true);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : 'Could not send your message. Please try again.'
      );
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center space-y-4">
        <CheckCircle2 className="w-16 h-16 text-[#4FA3D9] mx-auto" />
        <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Message sent!</h1>
        <p className="text-lg text-[#5A4A42]">
          Thank you for reaching out. A real person will read your note and reply if you left an
          email.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Contact us</h1>
      <p className="text-[#7A6A60]">
        A kind word, a question, an idea for a prayer — we would love to hear it. A real person
        reads every message.
      </p>

      <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-6 space-y-4">
        <div>
          <label htmlFor="message" className="font-bold text-[#3A2E2A] block mb-1">
            Your message
          </label>
          <Textarea
            id="message"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            maxLength={2000}
            className="rounded-xl border-2 border-[#F0E4D3]"
          />
        </div>
        <div>
          <label htmlFor="email" className="font-bold text-[#3A2E2A] block mb-1">
            Your email{' '}
            <span className="font-normal text-[#7A6A60]">(optional, so we can reply)</span>
          </label>
          <Input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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
          disabled={sending || !message.trim()}
          className="rounded-full bg-[#F4795B] hover:bg-[#D95A3C] text-white font-bold px-8"
        >
          {sending ? 'Sending...' : 'Send message'}
        </Button>
      </div>

      <section className="space-y-3 text-[#3A2E2A]">
        <h2 className={`${HEADING_FONT} text-2xl font-bold text-[#3A2E2A]`}>What to write about</h2>
        <p className="text-[#5A4A42]">Anything on your mind is welcome, for example:</p>
        <ul className="list-disc pl-6 space-y-1 text-[#5A4A42]">
          <li>A prayer idea you would like to see, or one you wrote yourself.</li>
          <li>A kind message, or a story about a prayer that helped.</li>
          <li>A problem with the site, such as a broken page or a prayer that will not load.</li>
          <li>Privacy questions, or a request to remove something you sent us.</li>
        </ul>
        <p className="text-[#5A4A42]">
          Looking for a quick answer? Check the{' '}
          <Link href="/faq" className="text-[#2C6E9B] font-semibold underline underline-offset-4">
            FAQ
          </Link>
          . To browse before you write, see the{' '}
          <Link
            href="/categories"
            className="text-[#2C6E9B] font-semibold underline underline-offset-4"
          >
            categories
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
