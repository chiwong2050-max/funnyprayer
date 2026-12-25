'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Heart, Share2, Bookmark, BookmarkCheck, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { COLORS } from '@/lib/theme';
import { useSavedPrayers } from '@/utils/useSavedPrayers';

type ShareCardProps = {
  title: string;
  body: string;
  category?: string;
  author?: string | null;
};

/** A cheerful share card drawn on a canvas from the prayer text — no server needed. */
export function PrayerShareCard({ title, body, category, author }: ShareCardProps) {
  const [cardUrl, setCardUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const makeCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm cream background with a sunshine-yellow band
    ctx.fillStyle = '#FFF9EE';
    ctx.fillRect(0, 0, 1080, 1080);
    ctx.fillStyle = '#FFD54A';
    ctx.fillRect(0, 0, 1080, 140);
    ctx.fillStyle = '#F4795B';
    ctx.fillRect(0, 140, 1080, 12);

    ctx.fillStyle = '#3A2E2A';
    ctx.font = 'bold 52px Georgia, serif';
    ctx.textAlign = 'center';
    const titleLines = wrapText(ctx, title, 960);
    let y = 260;
    titleLines.forEach((line) => {
      ctx.fillText(line, 540, y);
      y += 64;
    });

    ctx.font = '36px Georgia, serif';
    ctx.fillStyle = '#5A4A42';
    const bodyLines = wrapText(ctx, body, 920);
    y += 20;
    for (const line of bodyLines) {
      if (y > 940) break;
      ctx.fillText(line, 540, y);
      y += 52;
    }

    ctx.font = '30px Georgia, serif';
    ctx.fillStyle = '#2C6E9B';
    ctx.fillText(category ? `${category} · FunnyPrayer` : 'FunnyPrayer', 540, 1010);
    if (author) {
      ctx.font = '26px Georgia, serif';
      ctx.fillStyle = '#7A6A60';
      ctx.fillText(`— ${author}`, 540, 1050);
    }

    setCardUrl(canvas.toDataURL('image/png'));
  };

  const share = async () => {
    if (!cardUrl) makeCard();
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const text = `${title}\n\n${body}\n\nFrom FunnyPrayer`;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url: shareUrl });
        return;
      } catch {
        // user cancelled or share failed — fall through to copy
      }
    }
    await copyLink();
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${title}\n\n${body}\n\n${window.location.href}`);
      setCopied(true);
      toast.success('Copied! Now paste it in a message to a friend.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy. Please copy the link from the address bar.');
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <Button
          onClick={share}
          className="rounded-full bg-[#F4795B] hover:bg-[#D95A3C] text-white font-bold"
          style={{ backgroundColor: COLORS.coral }}
        >
          <Share2 className="w-4 h-4 mr-2" /> Send to a friend
        </Button>
        <Button
          onClick={copyLink}
          variant="outline"
          className="rounded-full border-2 border-[#4FA3D9] text-[#2C6E9B] hover:bg-[#EAF4FB]"
        >
          {copied ? <Check className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
          {copied ? 'Copied!' : 'Copy link'}
        </Button>
        <Button
          onClick={makeCard}
          variant="outline"
          className="rounded-full border-2 border-[#FFD54A] text-[#8A6A10] hover:bg-[#FFF6DC]"
        >
          Make share card
        </Button>
      </div>
      {cardUrl && (
        <div className="rounded-2xl border-2 border-[#F0E4D3] p-2 bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cardUrl} alt={`Share card for ${title}`} className="w-full max-w-sm rounded-xl" loading="lazy" width="600" height="315" />
          <p className="text-xs text-[#7A6A60] mt-2">
            Right-click or long-press the card to save it, then share the picture.
          </p>
        </div>
      )}
    </div>
  );
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

type SmileSaveProps = {
  prayerId: number;
  slug: string;
  thanksCount: number;
};

/** "Made me smile" tap (real count) + "Save" (remembered on this device). */
export function SmileSaveButtons({ prayerId, slug, thanksCount }: SmileSaveProps) {
  const { isSaved, toggleSave } = useSavedPrayers();
  const [count, setCount] = useState(thanksCount);
  const [tapped, setTapped] = useState(false);

  const smile = async () => {
    if (tapped) return;
    setTapped(true);
    setCount((c) => c + 1);
    try {
      const res = await fetch(`/api/prayers/${slug}/smile`, { method: 'POST' });
      if (!res.ok) throw Error(`Smile request failed: ${res.status}`);
      const data = await res.json();
      setCount(data.thanks_count);
    } catch (error) {
      console.error(error);
      setCount((c) => c - 1);
      setTapped(false);
      toast.error('Could not save your smile. Please try again.');
    }
  };

  const saved = isSaved(prayerId);

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        onClick={smile}
        disabled={tapped}
        className="rounded-full bg-[#FFD54A] hover:bg-[#E6A817] text-[#3A2E2A] font-bold"
        aria-label={tapped ? 'You already smiled' : 'Made me smile'}
      >
        <Heart className={`w-4 h-4 mr-2 ${tapped ? 'fill-current' : ''}`} />
        {tapped ? 'You smiled' : 'Made me smile'} · {count}
      </Button>
      <Button
        onClick={() => toggleSave(prayerId)}
        variant="outline"
        className="rounded-full border-2 border-[#F4795B] text-[#D95A3C] hover:bg-[#FDEEE9]"
        data-growth="growth-theme-2"
        aria-pressed={saved}
        aria-label={saved ? 'Saved on this device' : 'Save'}
      >
        {saved ? <BookmarkCheck className="w-4 h-4 mr-2" /> : <Bookmark className="w-4 h-4 mr-2" />}
        {saved ? 'Saved' : 'Save'}
      </Button>
    </div>
  );
}