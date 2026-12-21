import { NextResponse } from 'next/server';
import { SESSION_COOKIE } from '../../../../lib/terms.js';

export const dynamic = 'force-dynamic';

// POST /api/auth/sign-out — clears the demo session cookie.
// The terms acceptance record stays in the database, so the next sign-in
// skips the welcome screen (until the terms version is bumped).
export async function POST() {
  const response = NextResponse.json({ ok: true, user: null });
  response.cookies.set(SESSION_COOKIE, '', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 0 });
  return response;
}
