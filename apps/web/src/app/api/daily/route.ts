import { getDailyPrayer, todayInTz } from '@/lib/prayers';

export const dynamic = 'force-dynamic';

// GET /api/daily?date=yyyy-mm-dd — today's (or a given public day's) prayer
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const requested = (searchParams.get('date') || '').trim();
    const date = /^\d{4}-\d{2}-\d{2}$/.test(requested) ? requested : todayInTz();

    const prayer = await getDailyPrayer(date);
    if (!prayer) {
      return Response.json({ error: 'No prayer scheduled for this day' }, { status: 404 });
    }
    return Response.json({ prayer });
  } catch (error) {
    console.error('GET /api/daily failed', error);
    return Response.json({ error: "Could not load today's prayer" }, { status: 500 });
  }
}
