import { NextResponse } from 'next/server';
import { sessionUser } from '../../../../lib/auth-session.js';
import { recordTermsAcceptance } from '../../../../lib/db.js';
import { CURRENT_TERMS_VERSION } from '../../../../lib/terms.js';

export const dynamic = 'force-dynamic';

// POST /api/auth/accept-terms — record the clickwrap acceptance.
// Body: { agree: true, ageConfirmed: true }
// Stores who (signed-in user), when (timestamp) and terms version.
export async function POST(request) {
  const user = sessionUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
  }
  const body = await request.json().catch(() => null);
  if (!body?.agree) {
    return NextResponse.json({ error: 'You must agree to the Terms and Privacy Policy.' }, { status: 400 });
  }
  if (!body?.ageConfirmed) {
    return NextResponse.json({ error: 'You must confirm you are 13 or older.' }, { status: 400 });
  }
  const acceptance = recordTermsAcceptance(user, { ageConfirmed: true });
  return NextResponse.json({ ok: true, acceptance, termsVersion: CURRENT_TERMS_VERSION });
}
