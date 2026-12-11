import sql from '@/app/api/utils/sql';
import { requireAdmin } from '@/app/api/utils/admin';

export const dynamic = 'force-dynamic';

function toCsv(rows: Record<string, unknown>[]): string {
  if (!rows.length) return '';
  const headers = Object.keys(rows[0]);
  const escape = (value: unknown) => {
    const text = value === null || value === undefined ? '' : String(value);
    return `"${text.replace(/"/g, '""')}"`;
  };
  return [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(',')),
  ].join('\n');
}

// GET /api/admin/export?table=prayers|feedback|reports|submissions — CSV download
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { searchParams } = new URL(request.url);
    const table = (searchParams.get('table') || 'prayers').trim();

    let rows: Record<string, unknown>[] = [];
    if (table === 'feedback') {
      rows = await sql(
        `SELECT id, type, message, email, page, status, created_at FROM feedback ORDER BY id`
      );
    } else if (table === 'reports') {
      rows = await sql(
        `SELECT r.id, p.title AS prayer_title, r.reason, r.note, r.status, r.created_at
         FROM prayer_reports r JOIN prayers p ON p.id = r.prayer_id ORDER BY r.id`
      );
    } else if (table === 'submissions') {
      rows = await sql(
        `SELECT id, title, body, category, author_display, status, created_at
         FROM prayers WHERE source = 'visitor' ORDER BY id`
      );
    } else {
      rows = await sql(
        `SELECT id, slug, title, body, category, author_display, status, source, thanks_count, created_at
         FROM prayers ORDER BY id`
      );
    }

    return new Response(toCsv(rows), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="funnyprayer-${table}.csv"`,
      },
    });
  } catch (error) {
    console.error('GET /api/admin/export failed', error);
    return Response.json({ error: 'Could not export data' }, { status: 500 });
  }
}
