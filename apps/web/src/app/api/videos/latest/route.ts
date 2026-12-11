import { getLatestVideos } from '@/lib/videos';

export const dynamic = 'force-dynamic';

// GET /api/videos/latest — the newest 3 videos for the homepage strip.
export async function GET() {
  try {
    const videos = await getLatestVideos(3);
    return Response.json({ videos });
  } catch (error) {
    console.error('GET /api/videos/latest failed', error);
    return Response.json({ videos: [] });
  }
}
