import sql from '@/app/api/utils/sql';

export const dynamic = 'force-dynamic';

// POST /api/prayers/[slug]/smile — real "Made me smile" tap counter
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const rows = await sql(
      `UPDATE prayers SET thanks_count = thanks_count + 1
       WHERE slug = $1 AND status = 'published'
       RETURNING thanks_count`,
      [slug]
    );
    if (!rows[0]) {
      return Response.json({ error: 'Prayer not found' }, { status: 404 });
    }
    return Response.json({ thanks_count: rows[0].thanks_count });
  } catch (error) {
    console.error('POST /api/prayers/[slug]/smile failed', error);
    return Response.json({ error: 'Could not save your smile' }, { status: 500 });
  }
}
