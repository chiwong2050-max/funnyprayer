import sql from '@/app/api/utils/sql';

export const dynamic = 'force-dynamic';

// GET /api/categories — all categories with published prayer counts
export async function GET() {
  try {
    const rows = await sql(
      `SELECT c.slug, c.name, c.emoji, count(p.id)::int AS prayer_count
       FROM categories c
       LEFT JOIN prayers p ON p.category = c.slug AND p.status = 'published'
       GROUP BY c.slug, c.name, c.emoji, c.sort
       ORDER BY c.sort`
    );
    return Response.json({ categories: rows });
  } catch (error) {
    console.error('GET /api/categories failed', error);
    return Response.json({ error: 'Could not load categories' }, { status: 500 });
  }
}
