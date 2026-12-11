import sql from '@/app/api/utils/sql';

export const dynamic = 'force-dynamic';

// POST /api/feedback — "Report a problem / Suggest an idea" form from every footer
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const type = body.type === 'idea' ? 'idea' : 'problem';
    const message = String(body.message || '').trim();
    const email =
      String(body.email || '')
        .trim()
        .slice(0, 200) || null;
    const page =
      String(body.page || '')
        .trim()
        .slice(0, 200) || null;
    const honeypot = String(body.website || '');

    if (honeypot) {
      return Response.json({ ok: true });
    }
    if (!message || message.length > 2000) {
      return Response.json(
        { error: 'Please write a short message (up to 2000 characters).' },
        { status: 400 }
      );
    }

    await sql(`INSERT INTO feedback (type, message, email, page) VALUES ($1, $2, $3, $4)`, [
      type,
      message,
      email,
      page,
    ]);
    return Response.json({ ok: true });
  } catch (error) {
    console.error('POST /api/feedback failed', error);
    return Response.json(
      { error: 'Could not send your message. Please try again.' },
      { status: 500 }
    );
  }
}
