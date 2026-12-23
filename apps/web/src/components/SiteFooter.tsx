'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';

/** Footer with the "Report a problem / Suggest an idea" form, on every page. */
export function SiteFooter() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<'problem' | 'idea'>('problem');
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [website, setWebsite] = useState(''); // honeypot — humans leave this empty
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
        body: JSON.stringify({ type, message, email, page: pathname, website }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not send your message');
      }
      setSent(true);
      setMessage('');
      setEmail('');
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : 'Could not send your message. Please try again.'
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <footer className="mt-12 border-t-2 border-[#F0E4D3] bg-[#FFF6DC]">
      <div className="max-w-5xl mx-auto px-4 py-8 space-y-4">
        {!open ? (
          <button
            onClick={() => setOpen(true)}
            className="text-[#2C6E9B] font-semibold underline underline-offset-4"
          >
            Report a problem / Suggest an idea
          </button>
        ) : sent ? (
          <div className="rounded-2xl bg-white border-2 border-[#FFD54A] p-4">
            <p className="font-bold text-[#3A2E2A]">Thank you — your message is with the team.</p>
            <p className="text-[#7A6A60] text-sm mt-1">
              We read every note. You can close this box now.
            </p>
          </div>
        ) : (
          <div className="rounded-2xl bg-white border-2 border-[#F0E4D3] p-4 space-y-3">
            <div className="flex gap-2">
              <Button
                variant={type === 'problem' ? 'default' : 'outline'}
                onClick={() => setType('problem')}
                className={`rounded-full ${type === 'problem' ? 'bg-[#F4795B] hover:bg-[#D95A3C] text-white' : 'border-2 border-[#F0E4D3] text-[#7A6A60]'}`}
              >
                Report a problem
              </Button>
              <Button
                variant={type === 'idea' ? 'default' : 'outline'}
                onClick={() => setType('idea')}
                className={`rounded-full ${type === 'idea' ? 'bg-[#F4795B] hover:bg-[#D95A3C] text-white' : 'border-2 border-[#F0E4D3] text-[#7A6A60]'}`}
              >
                Suggest an idea
              </Button>
            </div>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                type === 'problem' ? 'What went wrong?' : 'What would make FunnyPrayer better?'
              }
              rows={3}
            />
            <Input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email (optional, so we can reply)"
              type="email"
            />
            {/* Honeypot: hidden from people, bots fill it in */}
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
              className="rounded-full bg-[#4FA3D9] hover:bg-[#2C6E9B] text-white font-bold"
            >
              {sending ? 'Sending...' : 'Send'}
            </Button>
          </div>
        )}
        <nav
          aria-label="Site information"
          className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-[#2C6E9B]"
        >
          <Link href="/prayers" className="hover:underline underline-offset-4">
            Prayers
          </Link>
          <Link href="/categories" className="hover:underline underline-offset-4">
            Categories
          </Link>
          <Link href="/faq" className="hover:underline underline-offset-4">
            FAQ
          </Link>
          <Link href="/about" className="hover:underline underline-offset-4">
            About
          </Link>
          <Link href="/contact" className="hover:underline underline-offset-4">
            Contact
          </Link>
          <Link href="/privacy" className="hover:underline underline-offset-4">
            Privacy
          </Link>
          <Link href="/terms" className="hover:underline underline-offset-4">
            Terms
          </Link>
        </nav>
        {/* A quiet courtesy cross-link line, not an ad. */}
        <nav
          aria-label="Related free apps"
          className="print:hidden flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-[#7A6A60]"
        >
          <span className="font-semibold">Related free apps:</span>
          <span>
            <a
              href="https://ourfaith.app/"
              className="font-semibold hover:underline underline-offset-4"
            >
              Our Faith
            </a>{' '}
            — community to pray, worship and find church
          </span>
          <span>
            <a
              href="https://pocketfaith.app/"
              className="font-semibold hover:underline underline-offset-4"
            >
              PocketFaith
            </a>{' '}
            — free Christian worship songs by mood
          </span>
          <span>
            <a
              href="https://radios.place/"
              className="font-semibold hover:underline underline-offset-4"
            >
              Radios.place
            </a>{' '}
            — free nonstop radio stations
          </span>
        </nav>
        {/* A small, quiet card pointing to sibling free tools. Not an ad. */}
        <aside
          aria-label="More helpful tools"
          className="print:hidden rounded-2xl bg-white border-2 border-[#F0E4D3] p-4"
        >
          <h2 className="text-sm font-bold text-[#3A2E2A]">More helpful tools</h2>
          <ul className="mt-2 space-y-2 text-sm text-[#7A6A60]">
            <li>
              <a
                href="https://just10minutes.app/"
                className="font-semibold text-[#2C6E9B] hover:underline underline-offset-4"
              >
                Just 10 Minutes
              </a>{' '}
              — take a free 10-minute motivation and focus break.
            </li>
            <li>
              <a
                href="https://mentalhealthmusic.app/"
                className="font-semibold text-[#2C6E9B] hover:underline underline-offset-4"
              >
                Mental Health Music
              </a>{' '}
              — listen to calm songs picked for how you feel.
            </li>
          </ul>
        </aside>
        <p className="text-sm text-[#7A6A60]">
          FunnyPrayer — a little prayer, a little smile. Made with kindness, for everyone.
        </p>
      </div>
    </footer>
  );
}
