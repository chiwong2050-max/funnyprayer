import sql from '@/app/api/utils/sql';
import { requireAdmin } from '@/app/api/utils/admin';

export const dynamic = 'force-dynamic';

// GET /api/admin/reports — open prayer reports
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const rows = await sql(
      `SELECT r.id, r.reason, r.note, r.status, r.created_at, p.title, p.slug
       FROM prayer_reports r JOIN prayers p ON p.id = r.prayer_id
       ORDER BY r.created_at DESC LIMIT 100`
    );
    return Response.json({ reports: rows });
  } catch (error) {
    console.error('GET /api/admin/reports failed', error);
    return Response.json({ error: 'Could not load reports' }, { status: 500 });
  }
}

// PATCH /api/admin/reports — { id, action: "resolve" }
export async function PATCH(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const body = await request.json();
    const id = parseInt(body.id, 10);
    if (!id) {
      return Response.json({ error: 'Invalid request' }, { status: 400 });
    }
    await sql(`UPDATE prayer_reports SET status = 'resolved' WHERE id = $1`, [id]);
    await sql(`INSERT INTO audit_log (action, detail) VALUES ($1, $2)`, [
      'report_resolved',
      `Report id ${id} resolved`,
    ]);
    return Response.json({ ok: true });
  } catch (error) {
    console.error('PATCH /api/admin/reports failed', error);
    return Response.json({ error: 'Could not update the report' }, { status: 500 });
  }
}
