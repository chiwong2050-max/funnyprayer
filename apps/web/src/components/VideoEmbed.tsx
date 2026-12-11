import { Play } from 'lucide-react';
import { embedUrl, isValidVideoId, watchUrl } from '@/lib/videos';

type VideoEmbedProps = {
  videoId: string;
  title: string;
  compact?: boolean;
};

// A vertical 9:16 YouTube player. Renders nothing at all for an invalid id, so
// pages without a video look exactly as before.
export function VideoEmbed({ videoId, title, compact = false }: VideoEmbedProps) {
  if (!isValidVideoId(videoId)) {
    return null;
  }

  const maxWidth = compact ? 'max-w-[280px]' : 'max-w-[340px]';

  return (
    <div className={`mx-auto w-full ${maxWidth} space-y-2`}>
      <div
        className="relative w-full overflow-hidden rounded-2xl border-2 border-[#FFD54A] bg-black"
        style={{ aspectRatio: '9 / 16' }}
      >
        <iframe
          src={embedUrl(videoId)}
          title={`Video: ${title}`}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 h-full w-full border-0"
        />
      </div>
      <a
        href={watchUrl(videoId)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-1 text-sm font-semibold text-[#2C6E9B] hover:text-[#D95A3C]"
      >
        <Play className="w-4 h-4 text-[#F4795B]" /> Watch on YouTube
      </a>
    </div>
  );
}
