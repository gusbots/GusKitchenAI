import { NextResponse } from 'next/server';
import { sessionPayload } from '../../../../lib/auth-session.js';

export const dynamic = 'force-dynamic';

// GET /api/auth/session — who is signed in (demo), and whether they still
// need to accept the current terms version.
export async function GET(request) {
  return NextResponse.json(sessionPayload(request));
}
