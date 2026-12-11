import { auth } from '@/lib/auth';

/**
 * Guards the admin API. Reads the better-auth session from the request and
 * allows only signed-in users whose email is listed in ADMIN_EMAILS
 * (comma-separated, case-insensitive). Returns a JSON response to send back
 * when the caller is not allowed, or null when they are.
 *
 * Fails closed: with ADMIN_EMAILS empty or unset, nobody is allowed.
 */
export async function requireAdmin(request: Request): Promise<Response | null> {
  const session = await auth.api.getSession({ headers: request.headers });
  const email = session?.user?.email?.trim().toLowerCase();
  if (!session?.user || !email) {
    return Response.json({ error: 'Please sign in.' }, { status: 401 });
  }

  const adminEmails = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

  if (adminEmails.length === 0 || !adminEmails.includes(email)) {
    return Response.json({ error: 'This account is not an admin.' }, { status: 403 });
  }

  return null;
}
