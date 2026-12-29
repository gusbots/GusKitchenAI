import ThemeSwitcher from '../../components/ThemeSwitcher.js';

export const dynamic = 'force-dynamic';

// Settings: appearance (theme + layout, saved on this device) and the
// photo cleanup tool.
export default function SettingsPage() {
  return (
    <div>
      <h2>Settings</h2>
      <section className="card" aria-label="Appearance">
        <h3>Appearance</h3>
        <p className="muted">
          Theme and layout are saved on this device — the kitchen monitor and
          your phone can each keep their own.
        </p>
        <ThemeSwitcher />
      </section>
      <section className="card" aria-label="Account and API">
        <h3>Account &amp; API</h3>
        <p className="muted">Sign in, and the recipes API for other front ends.</p>
        <p>
          <a className="button secondary" href="/#sign-in">Sign in</a>{' '}
          <a className="button secondary" href="/api/recipes">API</a>
        </p>
      </section>
      <section className="card" aria-label="Photos">
        <h3>Photos</h3>
        <p className="muted">
          Uploaded photos no recipe uses anymore, including duplicate copies
          of photos that are still linked.
        </p>
        <p><a className="button secondary" href="/admin/photos">Photo cleanup</a></p>
      </section>
    </div>
  );
}
