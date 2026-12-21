'use client';
import { useEffect, useState } from 'react';

// First-login welcome / clickwrap acceptance screen.
// Shown once per terms version: accepting records who, when and the version
// (terms_v1) in SQLite; later sign-ins skip this screen. If the terms text
// changes materially, bump CURRENT_TERMS_VERSION in lib/terms.js and this
// screen reappears on the next sign-in.
//
// Summaries only — no full legal documents yet. Replace the expandable
// summaries with links to real Terms/Privacy pages before a public launch.
export default function TermsAcceptance() {
  const [session, setSession] = useState(null);
  const [agree, setAgree] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function refresh() {
    const res = await fetch('/api/auth/session');
    setSession(await res.json().catch(() => ({ user: null })));
  }
  useEffect(() => { refresh(); }, []);

  async function demoSignIn() {
    setBusy(true);
    await fetch('/api/auth/demo-login', { method: 'POST' });
    await refresh();
    setBusy(false);
  }

  async function onContinue(e) {
    e.preventDefault();
    if (!agree || !ageConfirmed) return;
    setBusy(true); setError('');
    const res = await fetch('/api/auth/accept-terms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agree, ageConfirmed }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || 'Something went wrong.'); setBusy(false); return; }
    window.location.href = '/';
  }

  if (!session) return <p className="muted">Loading…</p>;

  if (!session.user) {
    return (
      <section className="card">
        <h2>Welcome to Recipe Branches</h2>
        <p>Sign in first, then we will show you the short version of our Terms and Privacy Policy — once.</p>
        <button type="button" onClick={demoSignIn} disabled={busy}>
          {busy ? 'Signing in…' : 'Continue with Google (demo)'}
        </button>
      </section>
    );
  }

  if (!session.needsAcceptance) {
    return (
      <section className="card">
        <h2>You are all set, {session.user.name}</h2>
        <p>
          You already accepted Terms {session.acceptance?.terms_version}
          {session.acceptance?.accepted_at ? ` on ${session.acceptance.accepted_at} UTC` : ''},
          so this screen is skipped on later sign-ins.
        </p>
        <p><a className="button" href="/">Continue to recipes</a></p>
      </section>
    );
  }

  return (
    <section className="card">
      <h2>Welcome to Recipe Branches, {session.user.name}</h2>
      <p><strong>The short version</strong> (full documents come before public launch):</p>
      <ul>
        <li>Your recipes stay yours. You give us permission to display them and let other cooks branch them into variations.</li>
        <li>Only post what you have rights to: <strong>your own words, your own photo</strong>, and credit what inspired you.</li>
        <li>
          A note on copyright: in the US, ingredient lists and simple directions generally
          aren&apos;t copyrightable — but stories, creative explanations and photos are.
          So don&apos;t copy a blogger&apos;s text or photo; write the steps your way.
        </li>
        <li>Dietary labels (vegan, gluten-free, …) are user-provided. Always verify ingredients yourself, especially with allergies.</li>
        <li>No conventional ads. Sponsored ingredient slots are always labeled “sponsored”.</li>
        <li>We never handle your password — Google sign-in sends us only your name, email and photo.</li>
      </ul>

      <details>
        <summary>Terms of Service — summary</summary>
        <p>
          You keep ownership of recipes you post and grant Recipe Branches a license to
          display them and allow branching/remixing with attribution to the original.
          Post only content you have rights to (own words, own photos; credit inspiration).
          Don&apos;t post unlawful, harmful or infringing content; repeat infringement ends
          the account. Recipes and dietary labels are user-provided and not guaranteed —
          cook safely and verify ingredients. The service is provided “as is”, without
          warranties, and liability is limited to the extent the law allows.
        </p>
      </details>
      <details>
        <summary>Privacy Policy — summary</summary>
        <p>
          We collect your name, email and profile photo from Google sign-in, the recipes
          and branches you create, and basic technical logs. We use them to run your
          account and the site, and share them only with the services that host the site
          (hosting, database, storage). We never receive or store your Google password.
          You can ask to export or delete your account and data.
        </p>
      </details>

      <form onSubmit={onContinue}>
        {error && <p role="alert" style={{ color: '#b3261e' }}>{error}</p>}
        <label className="checkbox-field">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          <span>I agree to the Terms of Service and Privacy Policy</span>
        </label>
        <label className="checkbox-field">
          <input type="checkbox" checked={ageConfirmed} onChange={(e) => setAgeConfirmed(e.target.checked)} />
          <span>I confirm I am 13 or older</span>
        </label>
        <p>
          <button type="submit" disabled={!agree || !ageConfirmed || busy}>
            {busy ? 'Saving…' : 'Continue'}
          </button>
        </p>
        <p className="muted">
          Accepting records who accepted, when, and the terms version ({session.termsVersion}).
          You will only see this screen again if the terms change materially.
        </p>
      </form>
    </section>
  );
}
