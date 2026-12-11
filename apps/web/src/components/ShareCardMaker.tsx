'use client';

import { useState } from 'react';
import { Download, Copy, Share2, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';

// 12 built-in cheerful background patterns (drawn on canvas, no image files)
const PATTERNS = [
  { name: 'Sunshine stripes', bg: '#FFF9EE', draw: drawStripes('#FFD54A') },
  { name: 'Sky dots', bg: '#EAF4FB', draw: drawDots('#4FA3D9') },
  { name: 'Coral waves', bg: '#FDEEE9', draw: drawWaves('#F4795B') },
  { name: 'Mint checks', bg: '#EDF9F1', draw: drawChecks('#7FC8A9') },
  { name: 'Lemon rays', bg: '#FFF6DC', draw: drawRays('#FFD54A') },
  { name: 'Lavender hearts', bg: '#F5F0FA', draw: drawHearts('#B79CE0') },
  { name: 'Peach confetti', bg: '#FFF3EC', draw: drawConfetti(['#F4795B', '#FFD54A', '#4FA3D9']) },
  { name: 'Blue scallops', bg: '#EAF4FB', draw: drawScallops('#4FA3D9') },
  { name: 'Butter cream', bg: '#FFF9EE', draw: drawDots('#E6A817') },
  { name: 'Sea foam', bg: '#EAF7F4', draw: drawWaves('#5FB8A5') },
  { name: 'Rose petals', bg: '#FDF0F3', draw: drawHearts('#E88CA0') },
  { name: 'Night sky', bg: '#2E3A4E', draw: drawStars('#FFD54A'), dark: true },
];

function drawStripes(color: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.25;
    for (let x = -h; x < w; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 40, 0);
      ctx.lineTo(x + 40 + h, h);
      ctx.lineTo(x + h, h);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
}

function drawDots(color: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.3;
    for (let y = 40; y < h; y += 90) {
      for (let x = 40; x < w; x += 90) {
        ctx.beginPath();
        ctx.arc(x + ((y / 90) % 2) * 45, y, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };
}

function drawWaves(color: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 6;
    for (let y = 60; y < h; y += 120) {
      ctx.beginPath();
      for (let x = 0; x <= w; x += 20) {
        const waveY = y + Math.sin(x / 60) * 15;
        if (x === 0) ctx.moveTo(x, waveY);
        else ctx.lineTo(x, waveY);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
}

function drawChecks(color: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.2;
    ctx.lineWidth = 3;
    for (let x = 0; x < w; x += 70) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 70) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
}

function drawRays(color: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.18;
    const cx = w / 2;
    const cy = -100;
    for (let i = 0; i < 24; i += 2) {
      const a1 = (i / 24) * Math.PI * 2;
      const a2 = ((i + 1) / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a1) * h * 1.5, cy + Math.sin(a1) * h * 1.5);
      ctx.lineTo(cx + Math.cos(a2) * h * 1.5, cy + Math.sin(a2) * h * 1.5);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
}

function drawHearts(color: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.25;
    for (let y = 60; y < h; y += 160) {
      for (let x = 60; x < w; x += 160) {
        drawHeartShape(ctx, x + ((y / 160) % 2) * 80, y, 14);
      }
    }
    ctx.globalAlpha = 1;
  };
}

function drawHeartShape(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.3);
  ctx.bezierCurveTo(x, y, x - size, y, x - size, y + size * 0.6);
  ctx.bezierCurveTo(x - size, y + size, x, y + size * 1.3, x, y + size * 1.6);
  ctx.bezierCurveTo(x, y + size * 1.3, x + size, y + size, x + size, y + size * 0.6);
  ctx.bezierCurveTo(x + size, y, x, y, x, y + size * 0.3);
  ctx.fill();
}

function drawConfetti(colors: string[]) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.globalAlpha = 0.35;
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = colors[i % colors.length];
      const x = (i * 197) % w;
      const y = (i * 131) % h;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((i % 6) * 0.5);
      ctx.fillRect(-6, -3, 12, 6);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  };
}

function drawScallops(color: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.2;
    for (let y = 0; y < h; y += 100) {
      for (let x = 0; x < w; x += 100) {
        ctx.beginPath();
        ctx.arc(x + 50, y, 50, Math.PI, 0);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  };
}

function drawStars(color: string) {
  return (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.7;
    for (let i = 0; i < 80; i++) {
      const x = (i * 233) % w;
      const y = (i * 157) % h;
      const r = 2 + (i % 3);
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  };
}

export type ShareCardOptions = {
  title: string;
  body: string;
  category?: string;
  author?: string | null;
  patternIndex?: number;
  size: 'portrait' | 'story';
};

const SIZES = {
  portrait: { w: 1080, h: 1350 },
  story: { w: 1080, h: 1920 },
};

/** Draws the share card on a canvas: prayer text with auto-fit sizing, pattern background, site name. */
export function renderShareCard(options: ShareCardOptions): string {
  const { title, body, category, author, patternIndex = 0, size } = options;
  const { w, h } = SIZES[size];
  const pattern = PATTERNS[patternIndex % PATTERNS.length];

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Background
  ctx.fillStyle = pattern.bg;
  ctx.fillRect(0, 0, w, h);
  pattern.draw(ctx, w, h);

  // White rounded card in the middle
  const cardMargin = 70;
  const cardRadius = 48;
  ctx.fillStyle = pattern.dark ? 'rgba(255,255,255,0.96)' : 'rgba(255,255,255,0.92)';
  roundRect(ctx, cardMargin, cardMargin, w - cardMargin * 2, h - cardMargin * 2, cardRadius);
  ctx.fill();

  // Site name at the top
  ctx.textAlign = 'center';
  ctx.fillStyle = pattern.dark ? '#2E3A4E' : '#D95A3C';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.fillText('FunnyPrayer', w / 2, cardMargin + 80);

  // Category chip
  let y = cardMargin + 140;
  if (category) {
    ctx.font = '30px Georgia, serif';
    ctx.fillStyle = pattern.dark ? '#5A6B85' : '#2C6E9B';
    ctx.fillText(category, w / 2, y);
    y += 60;
  }

  // Title with auto-fit
  const maxTextWidth = w - cardMargin * 2 - 80;
  let titleSize = 72;
  ctx.font = `bold ${titleSize}px Georgia, serif`;
  let titleLines = wrapText(ctx, title, maxTextWidth);
  while (titleLines.length > 3 && titleSize > 44) {
    titleSize -= 6;
    ctx.font = `bold ${titleSize}px Georgia, serif`;
    titleLines = wrapText(ctx, title, maxTextWidth);
  }
  ctx.fillStyle = pattern.dark ? '#1E2836' : '#3A2E2A';
  for (const line of titleLines) {
    ctx.fillText(line, w / 2, y);
    y += titleSize * 1.2;
  }
  y += 30;

  // Body with auto-fit: shrink until it fits the remaining space
  const bottomReserve = 140;
  const maxBodyHeight = h - y - bottomReserve;
  let bodySize = 44;
  ctx.font = `${bodySize}px Georgia, serif`;
  let bodyLines = wrapText(ctx, body, maxTextWidth);
  let lineHeight = bodySize * 1.45;
  while (bodyLines.length * lineHeight > maxBodyHeight && bodySize > 24) {
    bodySize -= 2;
    ctx.font = `${bodySize}px Georgia, serif`;
    bodyLines = wrapText(ctx, body, maxTextWidth);
    lineHeight = bodySize * 1.45;
  }
  ctx.fillStyle = pattern.dark ? '#2E3A4E' : '#5A4A42';
  for (const line of bodyLines) {
    if (y + lineHeight > h - bottomReserve) break;
    ctx.fillText(line, w / 2, y);
    y += lineHeight;
  }

  // Author at the bottom
  if (author) {
    ctx.font = '32px Georgia, serif';
    ctx.fillStyle = pattern.dark ? '#5A6B85' : '#7A6A60';
    ctx.fillText(`— ${author}`, w / 2, h - cardMargin - 60);
  }

  return canvas.toDataURL('image/png');
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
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

/** The share card picker + Download / Copy / Share buttons. Works on iPhone and Android. */
export function ShareCardMaker({
  title,
  body,
  category,
  author,
}: {
  title: string;
  body: string;
  category?: string;
  author?: string | null;
}) {
  const [patternIndex, setPatternIndex] = useState(0);
  const [size, setSize] = useState<'portrait' | 'story'>('portrait');
  const [cardUrl, setCardUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const make = () => {
    const url = renderShareCard({ title, body, category, author, patternIndex, size });
    setCardUrl(url);
    return url;
  };

  const confirm = (message: string) => {
    setStatus(message);
    setTimeout(() => setStatus(null), 3000);
  };

  const download = () => {
    const url = cardUrl || make();
    const link = document.createElement('a');
    link.href = url;
    link.download = 'funnyprayer-card.png';
    link.click();
    confirm('Image downloaded. Check your downloads or photos.');
  };

  const copy = async () => {
    const url = cardUrl || make();
    try {
      const blob = await (await fetch(url)).blob();
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      confirm('Image copied. Paste it in a message or post.');
    } catch {
      confirm('This browser cannot copy images. Try Download instead.');
    }
  };

  const share = async () => {
    const url = cardUrl || make();
    const pageUrl = typeof window !== 'undefined' ? window.location.href : '';
    try {
      const blob = await (await fetch(url)).blob();
      const file = new File([blob], 'funnyprayer-card.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], title, text: `${title} — from FunnyPrayer` });
        confirm('Shared! Thanks for spreading the smile.');
        return;
      }
      if (navigator.share) {
        await navigator.share({ title, text: `${title} — from FunnyPrayer`, url: pageUrl });
        confirm('Shared! Thanks for spreading the smile.');
        return;
      }
      confirm('Sharing is not available here. Try Download instead.');
    } catch (error) {
      if ((error as Error).name === 'AbortError') return; // user closed the share sheet
      confirm('Could not open the share sheet. Try Download instead.');
    }
  };

  const pattern = PATTERNS[patternIndex];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2 items-center">
        <Button
          onClick={() => setPatternIndex((patternIndex + 1) % PATTERNS.length)}
          variant="outline"
          className="rounded-full border-2 border-[#FFD54A] text-[#8A6A10] hover:bg-[#FFF6DC]"
        >
          <Palette className="w-4 h-4 mr-2" /> {pattern.name}
        </Button>
        <Button
          onClick={() => setSize(size === 'portrait' ? 'story' : 'portrait')}
          variant="outline"
          className="rounded-full border-2 border-[#F0E4D3] text-[#7A6A60]"
        >
          {size === 'portrait' ? '1080 × 1350' : '1080 × 1920'}
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={download}
          className="rounded-full bg-[#4FA3D9] hover:bg-[#2C6E9B] text-white font-bold"
        >
          <Download className="w-4 h-4 mr-2" /> Download image
        </Button>
        <Button
          onClick={copy}
          variant="outline"
          className="rounded-full border-2 border-[#4FA3D9] text-[#2C6E9B] hover:bg-[#EAF4FB] font-bold"
        >
          <Copy className="w-4 h-4 mr-2" /> Copy image
        </Button>
        <Button
          onClick={share}
          className="rounded-full bg-[#F4795B] hover:bg-[#D95A3C] text-white font-bold"
        >
          <Share2 className="w-4 h-4 mr-2" /> Share
        </Button>
      </div>

      {status && (
        <p className="rounded-xl bg-[#EDF9F1] border-2 border-[#7FC8A9] px-4 py-2 text-sm font-semibold text-[#2E6B4F]">
          {status}
        </p>
      )}

      {cardUrl && (
        <div className="rounded-2xl border-2 border-[#F0E4D3] p-2 bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cardUrl}
            alt={`Share card for ${title}`}
            className="w-full max-w-xs rounded-xl"
          />
        </div>
      )}
    </div>
  );
}
