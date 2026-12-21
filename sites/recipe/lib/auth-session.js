import { DEMO_USER, SESSION_COOKIE, CURRENT_TERMS_VERSION } from './terms.js';
import { getTermsAcceptance, needsTermsAcceptance } from './db.js';

// Demo session: a cookie holding the demo user id. This stands in for the
// session Supabase Auth / Auth.js will manage once real Google login is
// wired up. No passwords are ever handled here.
export function sessionUser(request) {
  const value = request.cookies.get(SESSION_COOKIE)?.value;
  return value === DEMO_USER.id ? DEMO_USER : null;
}

export function sessionPayload(request) {
  const user = sessionUser(request);
  if (!user) {
    return { user: null, acceptance: null, needsAcceptance: false, termsVersion: CURRENT_TERMS_VERSION };
  }
  return {
    user,
    acceptance: getTermsAcceptance(user.id),
    needsAcceptance: needsTermsAcceptance(user.id),
    termsVersion: CURRENT_TERMS_VERSION,
  };
}

export const SESSION_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  path: '/',
  maxAge: 60 * 60 * 24 * 30,
};
