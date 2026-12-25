'use client';

import { useState } from 'react';
import { Play } from 'lucide-react';
import {
  CHANNEL_NAME,
  embedUrl,
  isValidVideoId,
  thumbnailFallback,
} from '@/lib/video-utils';

type VideoEmbedProps = {
  videoId: string;
  title: string;
  thumbnailUrl?: string | null;
  compact?: boolean;
  showCredit?: boolean;
};

// A vertical 9:16 click-to-play facade. Renders nothing for an invalid id, so
// pages without a video look exactly as before. The YouTube iframe only loads
// after a tap, keeping the page fast and cookie-free until then.
export function VideoEmbed({
  videoId,
  title,
  thumbnailUrl,
  compact = false,
  showCredit = true,
}: VideoEmbedProps) {
  const [playing, setPlaying] = useState(false);

  if (!isValidVideoId(videoId)) {
    return null;
  }

  const maxWidth = compact ? 'max-w-[280px]' : 'max-w-[340px]';
  const thumb = thumbnailUrl || thumbnailFallback(videoId);

  return (
    <div className={`mx-auto w-full ${maxWidth} space-y-2`}>
      <div
        className="relative w-full overflow-hidden rounded-2xl border-2 border-[#FFD54A] bg-black"
        style={{ aspectRatio: '9 / 16' }}
      >
        {playing ? (
          <iframe
            src={embedUrl(videoId)}
            title={`Video: ${title}`}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            aria-label={`Play video: ${title}`}
            className="group absolute inset-0 block h-full w-full cursor-pointer border-0 bg-black p-0"
          >
            <img
              src={thumb}
              alt={title}
              width={480}
              height={360}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="rounded-full bg-black/70 p-4 transition-colors group-hover:bg-[#F4795B]">
                <Play className="h-8 w-8 fill-white text-white" />
              </span>
            </span>
          </button>
        )}
      </div>
      {showCredit && (
        <p className="text-center text-xs font-semibold text-[#7A6A60]">
          Credit: {CHANNEL_NAME}
        </p>
      )}
    </div>
  );
}
