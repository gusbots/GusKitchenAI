// Top banner: one bar, annotated-book logo + title on the left, the five
// kitchen icon nav circles on the right (approved 2026-12-25 mock).
// Icons are clean inline SVG (no emoji — the Pi monitor lacks emoji fonts).
// Recipe and Settings link to real pages; Rise/Drinks/Bread are separate
// sites/sections that don't exist yet, so they render as labeled,
// visibly-inactive placeholders rather than dead links.

function BookLogo() {
  return (
    <svg className="banner-logo" viewBox="0 0 64 64" role="img" aria-label="Annotated recipe book">
      {/* gold cover */}
      <path d="M32 12c-5-4-12-5-20-4v40c8-1 15 0 20 4 5-4 12-5 20-4V8c-8-1-15 0-20 4z" fill="#c9a227" />
      {/* parchment pages */}
      <path d="M32 15c-4.5-3.4-10.5-4.4-17-3.6v33.2c6.5-.8 12.5.2 17 3.6z" fill="#f7ecd2" />
      <path d="M32 15c4.5-3.4 10.5-4.4 17-3.6v33.2c-6.5-.8-12.5.2-17 3.6z" fill="#fdf6e0" />
      {/* written lines */}
      <g stroke="#7a6a45" strokeWidth="2" strokeLinecap="round">
        <path d="M19 20h9M19 26h9M19 32h7" />
        <path d="M36 20h9M36 26h9M36 32h7" />
      </g>
      {/* margin annotations in gold/green ink */}
      <g fill="none" stroke="#2e7d32" strokeWidth="2" strokeLinecap="round">
        <path d="M19 39c2 2 5 2 7 0" />
        <circle cx="41" cy="39" r="3" />
      </g>
      <path d="M32 15v33" stroke="#c9a227" strokeWidth="2" />
      {/* bookmark ribbon */}
      <path d="M44 8v14l-3.5-3L37 22V8z" fill="#8c2f2f" />
    </svg>
  );
}

const ICONS = {
  recipe: (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#cfe3cf" />
      <path d="M11 32a13 13 0 0 1 26 0z" fill="#d96f32" />
      <circle cx="24" cy="16.5" r="3" fill="#c9a227" />
      <rect x="8" y="33" width="32" height="3.4" rx="1.7" fill="#f2e3c2" />
      <path d="M18 12c2-2.4 5-2.4 7 0" fill="none" stroke="#5b8a5b" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  ),
  rise: (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#f6e7bd" />
      <path d="M13 38c3-4 7-5.5 11-5.5S32 34 35 38c-3 2-7 3-11 3s-8-1-11-3z" fill="#7a4a21" />
      <path d="M24 34V22" stroke="#2e7d32" strokeWidth="3" strokeLinecap="round" />
      <path d="M24 24c-6 1-10-2-11-8 6-1 10 2 11 8z" fill="#43a047" />
      <path d="M24 21c1-6 5-9 11-9 0 6-4 10-11 9z" fill="#2e7d32" />
    </svg>
  ),
  drinks: (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#f3cdb4" />
      <path d="M11 13h26L24 27z" fill="#bfe3e0" />
      <path d="M15.5 16h17L24 25.4z" fill="#e8a33d" />
      <path d="M24 27v9M17 39h14" stroke="#7fb5b0" strokeWidth="3" strokeLinecap="round" />
      <circle cx="29" cy="12" r="3.4" fill="#6b8e23" />
      <circle cx="33.5" cy="9" r="3" fill="#7fa32e" />
      <path d="M30 13l7-7" stroke="#c9a227" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ),
  bread: (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#cfe3cf" />
      <ellipse cx="24" cy="27" rx="15" ry="11" fill="#d98e3b" />
      <path d="M16 20l16 12M32 20L16 32" stroke="#f7ecd2" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="24" cy="24" r="23" fill="#f2d492" />
      <g strokeLinecap="round" strokeWidth="4">
        <path d="M12 16h24" stroke="#1e5631" />
        <path d="M12 24h24" stroke="#d96f32" />
        <path d="M12 32h24" stroke="#1e5631" />
      </g>
      <circle cx="31" cy="16" r="4.4" fill="#fdf6e0" stroke="#d96f32" strokeWidth="2.4" />
      <circle cx="18" cy="24" r="4.4" fill="#1e5631" />
      <circle cx="29" cy="32" r="4.4" fill="#fdf6e0" stroke="#d96f32" strokeWidth="2.4" />
    </svg>
  ),
};

const NAV = [
  { id: 'recipe', label: 'Recipe', href: '/', current: true },
  { id: 'rise', label: 'Rise', note: 'Rise — separate site, coming later' },
  { id: 'drinks', label: 'Drinks', note: 'Drinks — not built yet' },
  { id: 'bread', label: 'Bread', note: 'Bread — not built yet' },
  { id: 'settings', label: 'Settings', href: '/admin/photos' },
];

export default function Banner() {
  return (
    <header className="banner" aria-label="Recipe Branches">
      <div className="banner-inner">
        <a className="banner-brand" href="/">
          <BookLogo />
          <span className="banner-text">
            <strong>Recipe Branches</strong>
            <span>Cook it. Branch it. Keep what worked.</span>
          </span>
        </a>
        <nav className="banner-nav" aria-label="Kitchen sites">
          {NAV.map((item) => item.href ? (
            <a key={item.id} className={item.current ? 'banner-icon current' : 'banner-icon'}
              href={item.href} aria-current={item.current ? 'page' : undefined} title={item.label}>
              {ICONS[item.id]}
              <span>{item.label}</span>
            </a>
          ) : (
            <span key={item.id} className="banner-icon inactive" title={item.note} aria-disabled="true">
              {ICONS[item.id]}
              <span>{item.label}</span>
            </span>
          ))}
        </nav>
      </div>
    </header>
  );
}
