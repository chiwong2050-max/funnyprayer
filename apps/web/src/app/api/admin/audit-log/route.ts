import sql from '@/app/api/utils/sql';
import { requireAdmin } from '@/app/api/utils/admin';

export const dynamic = 'force-dynamic';

// GET /api/admin/audit-log — recent admin actions
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const rows = await sql(
      `SELECT id, actor, action, detail, created_at FROM audit_log ORDER BY created_at DESC LIMIT 100`
    );
    return Response.json({ log: rows });
  } catch (error) {
    console.error('GET /api/admin/audit-log failed', error);
    return Response.json({ error: 'Could not load the audit log' }, { status: 500 });
  }
}
