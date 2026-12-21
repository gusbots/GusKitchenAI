import { NextResponse } from 'next/server';
import { DEMO_USER, SESSION_COOKIE } from '../../../../lib/terms.js';
import { SESSION_COOKIE_OPTIONS, sessionPayload } from '../../../../lib/auth-session.js';

export const dynamic = 'force-dynamic';

// POST /api/auth/demo-login — placeholder for "Continue with Google".
// No real OAuth, no passwords: it signs in a fixed demo user so the
// first-login terms flow can be tried end to end. Later, Supabase Auth or
// Auth.js replaces this with Google's identity (name, email, photo).
export async function POST(request) {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE, DEMO_USER.id, SESSION_COOKIE_OPTIONS);
  // Recompute the payload as if the cookie were already present.
  const fakeRequest = { cookies: { get: () => ({ value: DEMO_USER.id }) } };
  const payload = sessionPayload(fakeRequest);
  return NextResponse.json({ ok: true, ...payload }, { headers: response.headers });
}
