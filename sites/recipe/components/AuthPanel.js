'use client';
import { useEffect, useState } from 'react';

// Demo sign-in panel. "Continue with Google" is still a placeholder — no
// real OAuth, no passwords. Clicking it signs in a fixed demo user; the
// first time, the welcome/terms screen (/welcome) appears before entering.
// Later sign-ins skip it because the acceptance is recorded in SQLite.
export default function AuthPanel() {
  const [session, setSession] = useState(null);
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const res = await fetch('/api/auth/session');
    setSession(await res.json().catch(() => ({ user: null })));
  }
  useEffect(() => { refresh(); }, []);

  async function signIn() {
    setBusy(true);
    const res = await fetch('/api/auth/demo-login', { method: 'POST' });
    const data = await res.json().catch(() => ({}));
    if (data.needsAcceptance) {
      window.location.href = '/welcome';
      return;
    }
    setSession(data);
    setBusy(false);
  }

  async function signOut() {
    setBusy(true);
    await fetch('/api/auth/sign-out', { method: 'POST' });
    await refresh();
    setBusy(false);
  }

  async function resetDemo() {
    setBusy(true);
    await fetch('/api/auth/reset-demo', { method: 'POST' });
    await fetch('/api/auth/sign-out', { method: 'POST' });
    await refresh();
    setBusy(false);
  }

  if (!session) {
    return (
      <section className="card" id="sign-in" aria-label="Sign in">
        <h3>Sign in with Google (demo)</h3>
        <p className="muted">Checking sign-in…</p>
      </section>
    );
  }

  if (!session.user) {
    return (
      <section className="card" id="sign-in" aria-label="Sign in">
        <h3>Sign in with Google (demo)</h3>
        <p>
          Google login is not wired up yet, and this site never handles passwords.
          For now this button signs in a demo user so you can try the first-login
          welcome screen. When you are ready, connect Google login for free with
          Supabase Auth or Auth.js — Google checks the password and sends back only
          name, email and photo. Setup steps are in the README, section “Google login”.
        </p>
        <button type="button" onClick={signIn} disabled={busy}>
          {busy ? 'Signing in…' : 'Continue with Google (demo)'}
        </button>
      </section>
    );
  }

  return (
    <section className="card" id="sign-in" aria-label="Signed in">
      <h3>Signed in as {session.user.name} (demo)</h3>
      {session.needsAcceptance ? (
        <p>
          One more step: please review and accept the Terms and Privacy Policy.{' '}
          <a href="/welcome">Continue to the welcome screen</a>
        </p>
      ) : (
        <p className="muted">
          Terms {session.acceptance?.terms_version} accepted
          {session.acceptance?.accepted_at ? ` on ${session.acceptance.accepted_at} UTC` : ''}.
          Later sign-ins skip the welcome screen.
        </p>
      )}
      <p>
        <button type="button" className="secondary" onClick={signOut} disabled={busy}>Sign out</button>{' '}
        <button type="button" className="link-button" onClick={resetDemo} disabled={busy}>
          Reset demo (show first-login screen again)
        </button>
      </p>
    </section>
  );
}
