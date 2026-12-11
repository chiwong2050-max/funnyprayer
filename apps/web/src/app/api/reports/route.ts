import sql from '@/app/api/utils/sql';

export const dynamic = 'force-dynamic';

// POST /api/reports — report a prayer (from the prayer page)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const prayerId = parseInt(body.prayerId, 10);
    const reason = String(body.reason || '')
      .trim()
      .slice(0, 100);
    const note =
      String(body.note || '')
        .trim()
        .slice(0, 1000) || null;
    const honeypot = String(body.website || '');

    if (honeypot) {
      return Response.json({ ok: true });
    }
    if (!prayerId || !reason) {
      return Response.json(
        { error: 'Please tell us why you are reporting this prayer.' },
        { status: 400 }
      );
    }

    await sql(`INSERT INTO prayer_reports (prayer_id, reason, note) VALUES ($1, $2, $3)`, [
      prayerId,
      reason,
      note,
    ]);
    return Response.json({ ok: true });
  } catch (error) {
    console.error('POST /api/reports failed', error);
    return Response.json(
      { error: 'Could not send your report. Please try again.' },
      { status: 500 }
    );
  }
}
