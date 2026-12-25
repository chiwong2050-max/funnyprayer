import sql from '@/app/api/utils/sql';

export const dynamic = 'force-dynamic';

// GET /api/saved?deviceId=... — prayers saved on this device (deviceId optional for localStorage fallback)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const deviceId = (searchParams.get('deviceId') || '').trim();
    if (!deviceId) {
      // No deviceId — return empty; localStorage is the primary store now
      return Response.json({ prayers: [] });
    }
    const rows = await sql(
      `SELECT p.id, p.slug, p.title, p.body, p.category, p.author_display, p.thanks_count
       FROM saved_prayers s JOIN prayers p ON p.id = s.prayer_id
       WHERE s.device_id = $1 AND p.status = 'published'
       ORDER BY s.created_at DESC`,
      [deviceId]
    );
    return Response.json({ prayers: rows });
  } catch (error) {
    console.error('GET /api/saved failed', error);
    return Response.json({ error: 'Could not load saved prayers' }, { status: 500 });
  }
}

// POST /api/saved — { deviceId, prayerId } to save, or { deviceId, prayerId, action: "remove" } to unsave
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const deviceId = String(body.deviceId || '').trim();
    const prayerId = parseInt(body.prayerId, 10);
    const action = body.action === 'remove' ? 'remove' : 'save';

    if (!deviceId || !prayerId) {
      return Response.json({ error: 'Missing device or prayer' }, { status: 400 });
    }

    if (action === 'remove') {
      await sql(`DELETE FROM saved_prayers WHERE device_id = $1 AND prayer_id = $2`, [
        deviceId,
        prayerId,
      ]);
      return Response.json({ ok: true, saved: false });
    }

    await sql(
      `INSERT INTO saved_prayers (device_id, prayer_id) VALUES ($1, $2)
       ON CONFLICT (device_id, prayer_id) DO NOTHING`,
      [deviceId, prayerId]
    );
    return Response.json({ ok: true, saved: true });
  } catch (error) {
    console.error('POST /api/saved failed', error);
    return Response.json({ error: 'Could not update saved prayers' }, { status: 500 });
  }
}