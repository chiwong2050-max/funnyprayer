import sql from '@/app/api/utils/sql';
import { requireAdmin } from '@/app/api/utils/admin';

export const dynamic = 'force-dynamic';

// GET /api/admin/submissions?status=pending — visitor prayers waiting for review
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { searchParams } = new URL(request.url);
    const status = (searchParams.get('status') || 'pending').trim();
    const rows = await sql(
      `SELECT id, slug, title, body, category, author_display, status, source, created_at
       FROM prayers WHERE source = 'visitor' AND status = $1 ORDER BY created_at DESC`,
      [status]
    );
    return Response.json({ submissions: rows });
  } catch (error) {
    console.error('GET /api/admin/submissions failed', error);
    return Response.json({ error: 'Could not load submissions' }, { status: 500 });
  }
}

// PATCH /api/admin/submissions — { id, action: "approve"|"hide", title?, body?, category? }
export async function PATCH(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const body = await request.json();
    const id = parseInt(body.id, 10);
    const action = body.action;
    if (!id || !['approve', 'hide'].includes(action)) {
      return Response.json({ error: 'Invalid request' }, { status: 400 });
    }

    const newStatus = action === 'approve' ? 'published' : 'hidden';
    const updates: string[] = ['status = $2'];
    const values: (string | number)[] = [id, newStatus];

    if (body.title) {
      values.push(String(body.title).trim().slice(0, 120));
      updates.push(`title = $${values.length}`);
    }
    if (body.body) {
      const text = String(body.body).trim();
      if (text.length > 800) {
        return Response.json(
          { error: 'Prayer body must be 800 characters or fewer.' },
          { status: 400 }
        );
      }
      values.push(text);
      updates.push(`body = $${values.length}`);
    }
    if (body.category) {
      values.push(String(body.category).trim());
      updates.push(`category = $${values.length}`);
    }

    await sql(`UPDATE prayers SET ${updates.join(', ')} WHERE id = $1`, values);
    await sql(`INSERT INTO audit_log (action, detail) VALUES ($1, $2)`, [
      `submission_${action}d`,
      `Prayer id ${id} ${action}d by admin`,
    ]);
    return Response.json({ ok: true });
  } catch (error) {
    console.error('PATCH /api/admin/submissions failed', error);
    return Response.json({ error: 'Could not update the submission' }, { status: 500 });
  }
}
