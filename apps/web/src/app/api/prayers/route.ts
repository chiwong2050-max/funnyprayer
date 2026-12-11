import sql from '@/app/api/utils/sql';
import { checkSubmission } from '@/lib/moderation';

export const dynamic = 'force-dynamic';

// Simple in-memory rate limit: 5 submissions per device per day.
// (Per serverless instance; the database check below is the source of truth.)
const rateLimits = new Map<string, { date: string; count: number }>();
const DAILY_LIMIT = 5;

function isRateLimited(deviceId: string): boolean {
  const today = new Date().toISOString().slice(0, 10);
  const entry = rateLimits.get(deviceId);
  if (!entry || entry.date !== today) {
    rateLimits.set(deviceId, { date: today, count: 0 });
    return false;
  }
  return entry.count >= DAILY_LIMIT;
}

function countSubmission(deviceId: string) {
  const today = new Date().toISOString().slice(0, 10);
  const entry = rateLimits.get(deviceId) || { date: today, count: 0 };
  entry.count += 1;
  rateLimits.set(deviceId, entry);
}

// GET /api/prayers?search=&category=&sort=newest|az|smiles&page=1&perPage=12
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = (searchParams.get('search') || '').trim();
    const category = (searchParams.get('category') || '').trim();
    const sort = searchParams.get('sort') || 'newest';
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const perPage = Math.min(
      50,
      Math.max(1, parseInt(searchParams.get('perPage') || '12', 10) || 12)
    );

    const where: string[] = ["status = 'published'"];
    const values: (string | number)[] = [];

    if (search) {
      values.push(`%${search}%`);
      where.push(`(title ILIKE $${values.length} OR body ILIKE $${values.length})`);
    }
    if (category) {
      values.push(category);
      where.push(`category = $${values.length}`);
    }

    const orderBy =
      sort === 'az'
        ? 'title ASC'
        : sort === 'smiles'
          ? 'thanks_count DESC, created_at DESC'
          : 'created_at DESC';

    const whereSql = where.join(' AND ');
    const countRows = await sql(
      `SELECT count(*)::int AS total FROM prayers WHERE ${whereSql}`,
      values
    );
    const total = countRows[0]?.total ?? 0;

    values.push(perPage, (page - 1) * perPage);
    const rows = await sql(
      `SELECT id, slug, title, body, category, author_display, thanks_count, created_at
       FROM prayers WHERE ${whereSql} ORDER BY ${orderBy} LIMIT $${values.length - 1} OFFSET $${values.length}`,
      values
    );

    return Response.json({
      prayers: rows,
      total,
      page,
      perPage,
      totalPages: Math.max(1, Math.ceil(total / perPage)),
    });
  } catch (error) {
    console.error('GET /api/prayers failed', error);
    return Response.json({ error: 'Could not load prayers' }, { status: 500 });
  }
}

// POST /api/prayers — visitor submission (pending until an admin approves)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const title = String(body.title || '').trim();
    const prayerBody = String(body.body || '').trim();
    const category = String(body.category || '').trim();
    const authorDisplay = String(body.author_display || '')
      .trim()
      .slice(0, 40);
    const honeypot = String(body.website || '');
    const deviceId = String(body.deviceId || 'unknown').slice(0, 80);

    if (honeypot) {
      // Silently accept honeypot spam but do nothing with it
      return Response.json({ ok: true });
    }
    if (!title || title.length > 120) {
      return Response.json(
        { error: 'Please give your prayer a short title (up to 120 characters).' },
        { status: 400 }
      );
    }
    if (!prayerBody || prayerBody.length > 800) {
      return Response.json(
        { error: 'Your prayer needs a body of 1–800 characters.' },
        { status: 400 }
      );
    }
    if (!category) {
      return Response.json({ error: 'Please pick a category.' }, { status: 400 });
    }

    // Rate limit: 5 submissions per visitor per day (checked in the database too)
    const today = new Date().toISOString().slice(0, 10);
    const countRows = await sql(
      `SELECT count(*)::int AS today_count FROM prayers
       WHERE source = 'visitor' AND submitter_device = $1 AND created_at::date = ${today}::date`,
      [deviceId]
    );
    if (isRateLimited(deviceId) || (countRows[0]?.today_count ?? 0) >= DAILY_LIMIT) {
      return Response.json(
        {
          error:
            'You have sent 5 prayers today — that is the daily limit. Please try again tomorrow.',
        },
        { status: 429 }
      );
    }

    // Rude-word and spam check: flags for review, nothing is rejected outright
    const check = checkSubmission({ title, body: prayerBody, nickname: authorDisplay });

    const slug = `visitor-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    await sql(
      `INSERT INTO prayers (slug, title, body, category, author_display, status, source, submitter_device, flagged, moderation_note)
       VALUES ($1, $2, $3, $4, $5, 'pending', 'visitor', $6, $7, $8)`,
      [
        slug,
        title,
        prayerBody,
        category,
        authorDisplay || null,
        deviceId,
        check.flagged,
        check.reasons.join('; ') || null,
      ]
    );
    countSubmission(deviceId);
    await sql(`INSERT INTO audit_log (action, detail) VALUES ($1, $2)`, [
      check.flagged ? 'submission_flagged' : 'submission_received',
      `Visitor prayer "${title}"${check.flagged ? ` — flagged: ${check.reasons.join('; ')}` : ' submitted for review'}`,
    ]);

    return Response.json({ ok: true });
  } catch (error) {
    console.error('POST /api/prayers failed', error);
    return Response.json(
      { error: 'Could not send your prayer. Please try again.' },
      { status: 500 }
    );
  }
}
