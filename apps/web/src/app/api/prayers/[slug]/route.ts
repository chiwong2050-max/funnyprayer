import sql from '@/app/api/utils/sql';

export const dynamic = 'force-dynamic';

// GET /api/prayers/[slug] — one prayer + related prayers in the same category
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const rows = await sql(
      `SELECT id, slug, title, body, category, author_display, thanks_count, created_at
                            FROM prayers WHERE slug = $1 AND status = 'published'`,
      [slug]
    );
    const prayer = rows[0];
    if (!prayer) {
      return Response.json({ error: 'Prayer not found' }, { status: 404 });
    }
    const related = await sql(
      `SELECT slug, title, category FROM prayers
       WHERE status = 'published' AND category = $1 AND id != $2
       ORDER BY thanks_count DESC, created_at DESC LIMIT 3`,
      [prayer.category, prayer.id]
    );
    return Response.json({ prayer, related });
  } catch (error) {
    console.error('GET /api/prayers/[slug] failed', error);
    return Response.json({ error: 'Could not load this prayer' }, { status: 500 });
  }
}
