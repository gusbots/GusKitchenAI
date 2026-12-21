// Small top banner. The art lives ONLY in the banner (per-theme CSS in
// globals.css); the page background below stays plain for readability.
export default function Banner() {
  return (
    <header className="banner" aria-label="Recipe Branches">
      <svg className="banner-art" viewBox="0 0 800 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <path className="banner-trail" d="M-10 90 C 150 40, 300 110, 450 60 S 700 30, 820 70" fill="none" strokeWidth="3" strokeDasharray="8 8" />
        <circle className="banner-node" cx="120" cy="62" r="9" />
        <circle className="banner-node" cx="330" cy="84" r="7" />
        <circle className="banner-node" cx="540" cy="48" r="10" />
        <circle className="banner-node" cx="700" cy="58" r="7" />
        <circle className="banner-motif" cx="660" cy="34" r="20" />
        <ellipse className="banner-motif alt" cx="90" cy="34" rx="30" ry="16" />
        <rect className="banner-motif" x="400" y="18" width="44" height="30" rx="8" />
      </svg>
      <div className="banner-text">
        <strong>Recipe Branches</strong>
        <span>Cook it. Branch it. Keep what worked.</span>
      </div>
    </header>
  );
}
