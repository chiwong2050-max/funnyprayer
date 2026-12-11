import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Paths that must never be indexed (checked pages and filtered lists).
const NOINDEX_PATHS = ['/search', '/saved', '/send', '/report', '/embed', '/admin'];

// Basic security headers for every response.
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  const { pathname, search } = request.nextUrl;
  const isNoindex =
    NOINDEX_PATHS.includes(pathname) ||
    pathname === '/account' ||
    pathname.startsWith('/account/') ||
    ((pathname === '/prayers' ||
      pathname === '/videos' ||
      pathname.startsWith('/category/')) &&
      search.length > 1);

  if (isNoindex) {
    response.headers.set('X-Robots-Tag', 'noindex, follow');
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.png).*)'],
};
