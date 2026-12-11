'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle2 } from 'lucide-react';
import { useDeviceId } from '@/utils/useDeviceId';
import { HEADING_FONT } from '@/lib/theme';

type Category = { slug: string; name: string; emoji: string };

const MAX_BODY = 800;

export default function SubmitPage() {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [category, setCategory] = useState('');
  const [authorDisplay, setAuthorDisplay] = useState('');
  const [website, setWebsite] = useState(''); // honeypot — humans leave this empty
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const deviceId = useDeviceId();

  const categories = useQuery<Category[]>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await fetch('/api/categories');
      if (!res.ok) throw new Error('Could not load categories');
      const data = await res.json();
      return data.categories;
    },
  });

  const send = async () => {
    setSending(true);
    setError(null);
    try {
      const res = await fetch('/api/prayers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          body,
          category,
          author_display: authorDisplay,
          website,
          deviceId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not send your prayer');
      }
      setSent(true);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error ? err.message : 'Could not send your prayer. Please try again.'
      );
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center space-y-4">
        <CheckCircle2 className="w-16 h-16 text-[#4FA3D9] mx-auto" />
        <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Thank you!</h1>
        <p className="text-lg text-[#5A4A42]">
          Your prayer is in and waiting for a friendly review. If it fits the funny-but-kind spirit,
          it will appear in the collection soon.
        </p>
        <Link href="/">
          <Button className="rounded-full bg-[#F4795B] hover:bg-[#D95A3C] text-white font-bold">
            Back to today&apos;s prayer
          </Button>
        </Link>
      </div>
    );
  }

  const remaining = MAX_BODY - body.length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <h1 className={`${HEADING_FONT} text-4xl font-bold text-[#3A2E2A]`}>Submit a prayer</h1>

      {/* Rules panel */}
      <div className="rounded-2xl bg-[#FFF6DC] border-2 border-[#FFD54A] p-4 space-y-1">
        <p className="font-bold text-[#3A2E2A]">The house rules</p>
        <ul className="text-sm text-[#5A4A42] list-disc list-inside space-y-1">
          <li>Funny but kind — the kind of joke you would tell at a family table.</li>
          <li>Respectful of God, of faith, and of everyone&apos;s beliefs. Never mocking.</li>
          <li>No names of real people, no rude words.</li>
          <li>Keep it short — up to 800 characters.</li>
        </ul>
      </div>

      <div className="rounded-3xl bg-white border-2 border-[#F0E4D3] p-6 space-y-4">
        <div>
          <label htmlFor="title" className="font-bold text-[#3A2E2A] block mb-1">
            Title
          </label>
          <Input
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            placeholder="A prayer for..."
            className="rounded-xl border-2 border-[#F0E4D3]"
          />
        </div>
        <div>
          <label htmlFor="body" className="font-bold text-[#3A2E2A] block mb-1">
            Your prayer{' '}
            <span
              className={`font-normal ${remaining < 100 ? 'text-[#D95A3C]' : 'text-[#7A6A60]'}`}
            >
              {body.length}/{MAX_BODY}
            </span>
          </label>
          <Textarea
            id="body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={MAX_BODY}
            rows={6}
            placeholder="Dear God, ..."
            className="rounded-xl border-2 border-[#F0E4D3]"
          />
        </div>
        <div>
          <label htmlFor="category" className="font-bold text-[#3A2E2A] block mb-1">
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border-2 border-[#F0E4D3] bg-white px-3 py-2"
          >
            <option value="">Pick a category...</option>
            {(categories.data || []).map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.emoji} {cat.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="author" className="font-bold text-[#3A2E2A] block mb-1">
            Nickname <span className="font-normal text-[#7A6A60]">(optional)</span>
          </label>
          <Input
            id="author"
            value={authorDisplay}
            onChange={(e) => setAuthorDisplay(e.target.value)}
            maxLength={40}
            placeholder="e.g. A grateful early bird"
            className="rounded-xl border-2 border-[#F0E4D3]"
          />
        </div>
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
          disabled={sending || !title.trim() || !body.trim() || !category}
          className="rounded-full bg-[#F4795B] hover:bg-[#D95A3C] text-white font-bold px-8"
        >
          {sending ? 'Sending...' : 'Send for review'}
        </Button>
        <p className="text-sm text-[#7A6A60]">
          Submissions wait for a person to check them. Nothing goes up straight away.
        </p>
      </div>
    </div>
  );
}
