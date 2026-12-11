import sql from '@/app/api/utils/sql';
import { requireAdmin } from '@/app/api/utils/admin';

export const dynamic = 'force-dynamic';

// GET /api/admin/schedule?month=2026-12 — the daily schedule for a month
export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const { searchParams } = new URL(request.url);
    const month = (searchParams.get('month') || '').trim();
    let rows;
    if (/^\d{4}-\d{2}$/.test(month)) {
      rows = await sql(
        `SELECT s.date, p.id AS prayer_id, p.title, p.slug
         FROM daily_schedule s JOIN prayers p ON p.id = s.prayer_id
         WHERE to_char(s.date, 'YYYY-MM') = $1 ORDER BY s.date`,
        [month]
      );
    } else {
      rows = await sql(
        `SELECT s.date, p.id AS prayer_id, p.title, p.slug
         FROM daily_schedule s JOIN prayers p ON p.id = s.prayer_id
         ORDER BY s.date DESC LIMIT 31`
      );
    }
    return Response.json({ schedule: rows });
  } catch (error) {
    console.error('GET /api/admin/schedule failed', error);
    return Response.json({ error: 'Could not load the schedule' }, { status: 500 });
  }
}

// PUT /api/admin/schedule — { date: "yyyy-mm-dd", prayerId } to set one day's prayer
export async function PUT(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  try {
    const body = await request.json();
    const date = String(body.date || '').trim();
    const prayerId = parseInt(body.prayerId, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !prayerId) {
      return Response.json({ error: 'Please pick a date and a prayer.' }, { status: 400 });
    }
    await sql(
      `INSERT INTO daily_schedule (date, prayer_id) VALUES ($1, $2)
       ON CONFLICT (date) DO UPDATE SET prayer_id = $2`,
      [date, prayerId]
    );
    await sql(`INSERT INTO audit_log (action, detail) VALUES ($1, $2)`, [
      'schedule_updated',
      `${date} now shows prayer id ${prayerId}`,
    ]);
    return Response.json({ ok: true });
  } catch (error) {
    console.error('PUT /api/admin/schedule failed', error);
    return Response.json({ error: 'Could not update the schedule' }, { status: 500 });
  }
}
