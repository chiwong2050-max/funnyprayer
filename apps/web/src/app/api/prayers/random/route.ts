import sql from '@/app/api/utils/sql';

export const dynamic = 'force-dynamic';

// GET /api/prayers/random — a random published prayer for "Read another random one"
export async function GET() {
  try {
    const rows = await sql(
      `SELECT id, slug, title, body, category, author_display, thanks_count
       FROM prayers WHERE status = 'published'
       ORDER BY random() LIMIT 1`
    );
    if (!rows[0]) {
      return Response.json({ error: 'No prayers yet' }, { status: 404 });
    }
    return Response.json({ prayer: rows[0] });
  } catch (error) {
    console.error('GET /api/prayers/random failed', error);
    return Response.json({ error: 'Could not find a random prayer' }, { status: 500 });
  }
}
