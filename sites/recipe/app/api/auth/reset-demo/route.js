import { NextResponse } from 'next/server';
import { sessionUser } from '../../../../lib/auth-session.js';
import { resetTermsAcceptances } from '../../../../lib/db.js';

export const dynamic = 'force-dynamic';

// POST /api/auth/reset-demo — demo helper only: forget the signed-in demo
// user's terms acceptances so the first-login welcome screen shows again on
// the next sign-in. (Deleting data/recipes.db and re-seeding does the same.)
// Remove or protect this endpoint before any real launch.
export async function POST(request) {
  const user = sessionUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Sign in first.' }, { status: 401 });
  }
  const deleted = resetTermsAcceptances(user.id);
  return NextResponse.json({ ok: true, deleted });
}
