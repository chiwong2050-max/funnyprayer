'use client';

import { useState } from 'react';
import { Share2, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

/**
 * "Send to a friend" — builds a short friendly message with the link and opens
 * the phone share sheet, with a copy fallback. Shows a clear confirmation.
 */
export function SendToFriend({ title, body, slug }: { title: string; body: string; slug: string }) {
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const message = `${title}\n\n${body}\n\nFrom FunnyPrayer`;
  const url = typeof window !== 'undefined' ? `${window.location.origin}/prayer/${slug}` : '';

  const confirm = (text: string) => {
    setStatus(text);
    setTimeout(() => setStatus(null), 3000);
  };

  const send = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: message, url });
        confirm('Sent! Your friend has a smile coming.');
        return;
      } catch (error) {
        if ((error as Error).name === 'AbortError') return; // user closed the sheet
        // fall through to copy
      }
    }
    await copy();
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${message}\n${url}`);
      setCopied(true);
      confirm('Copied! Now paste it in a message to your friend.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      confirm('Could not copy. Please copy the link from the address bar.');
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={send}
          className="rounded-full bg-[#F4795B] hover:bg-[#D95A3C] text-white font-bold"
        >
          <Share2 className="w-4 h-4 mr-2" /> Send to a friend
        </Button>
        <Button
          onClick={copy}
          variant="outline"
          className="rounded-full border-2 border-[#4FA3D9] text-[#2C6E9B] hover:bg-[#EAF4FB]"
        >
          {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
          {copied ? 'Copied!' : 'Copy message'}
        </Button>
      </div>
      {status && (
        <p className="rounded-xl bg-[#EDF9F1] border-2 border-[#7FC8A9] px-4 py-2 text-sm font-semibold text-[#2E6B4F]">
          {status}
        </p>
      )}
    </div>
  );
}
