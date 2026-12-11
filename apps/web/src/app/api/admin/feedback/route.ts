import sql from '@/app/api/utils/sql';
import { requireAdmin } from '@/app/api/utils/admin';

export const dynamic = 'force-dynamic';

// GET /api/admin/feedback — all feedback messages
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const rows = await sql(
      `SELECT id, type, message, email, page, status, created_at FROM feedback ORDER BY created_at DESC LIMIT 200`
    );
    return Response.json({ feedback: rows });
  } catch (error) {
    console.error('GET /api/admin/feedback failed', error);
    return Response.json({ error: 'Could not load feedback' }, { status: 500 });
  }
}

// PATCH /api/admin/feedback — { id, status: "read"|"done" }
export async function PATCH(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const body = await request.json();
    const id = parseInt(body.id, 10);
    const status = body.status === 'done' ? 'done' : 'read';
    if (!id) {
      return Response.json({ error: 'Invalid request' }, { status: 400 });
    }
    await sql(`UPDATE feedback SET status = $2 WHERE id = $1`, [id, status]);
    return Response.json({ ok: true });
  } catch (error) {
    console.error('PATCH /api/admin/feedback failed', error);
    return Response.json({ error: 'Could not update the feedback' }, { status: 500 });
  }
}
