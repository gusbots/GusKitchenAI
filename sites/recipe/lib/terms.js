// First-login terms acceptance (demo auth).
//
// Google login is still a placeholder: no real OAuth and no passwords are
// handled anywhere. The "demo user" below stands in for the identity Google
// would return later (id, name, email, photo) via Supabase Auth or Auth.js.
//
// When the Terms/Privacy text changes materially, bump CURRENT_TERMS_VERSION
// (e.g. 'terms_v2'). Anyone whose latest acceptance is an older version is
// shown the welcome screen again on their next sign-in.
export const CURRENT_TERMS_VERSION = 'terms_v1';

export const DEMO_USER = {
  id: 'demo-user',
  name: 'Demo Cook',
  email: 'demo@example.com',
};

export const SESSION_COOKIE = 'rb_demo_user';
