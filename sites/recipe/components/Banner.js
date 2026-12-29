// Top banner: restored light gradient + trail/node/motif art (the
// pre-forest banner Gustavo preferred, 2026-12-29), with the annotated-book
// logo + title on the left and the six kitchen icon nav circles on the
// right. Icons are detailed inline SVG matching the approved 2026-12-25
// sheet: soft pastel circles, glossy shaded subjects (no emoji — the Pi
// monitor lacks emoji fonts). Since 2026-12-29 this is ONE site with four
// sections (Recipes / Rise / Drinks / Bread, each its own database), so
// every icon links to its section and the current one is highlighted.
'use client';
import { usePathname } from 'next/navigation';

function BookLogo() {
  return (
    <svg className="banner-logo" viewBox="0 0 64 64" role="img" aria-label="Annotated recipe book">
      <defs>
        <linearGradient id="book-cover" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e3bc3a" /><stop offset="1" stopColor="#a87f14" />
        </linearGradient>
        <linearGradient id="book-page-l" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f3e3ba" /><stop offset="1" stopColor="#fdf6e0" />
        </linearGradient>
        <linearGradient id="book-page-r" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#f3e3ba" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="56" rx="22" ry="3.4" fill="#1e5631" opacity=".18" />
      <path d="M32 12c-5-4-12-5-20-4v40c8-1 15 0 20 4 5-4 12-5 20-4V8c-8-1-15 0-20 4z" fill="url(#book-cover)" />
      <path d="M32 15c-4.5-3.4-10.5-4.4-17-3.6v33.2c6.5-.8 12.5.2 17 3.6z" fill="url(#book-page-l)" />
      <path d="M32 15c4.5-3.4 10.5-4.4 17-3.6v33.2c-6.5-.8-12.5.2-17 3.6z" fill="url(#book-page-r)" />
      <g stroke="#7a6a45" strokeWidth="2" strokeLinecap="round">
        <path d="M19 20h9M19 26h9M19 32h7" />
        <path d="M36 20h9M36 26h9M36 32h7" />
      </g>
      <g fill="none" stroke="#2e7d32" strokeWidth="2" strokeLinecap="round">
        <path d="M19 39c2 2 5 2 7 0" />
        <circle cx="41" cy="39" r="3" />
      </g>
      <path d="M32 15v33" stroke="#c9a227" strokeWidth="2" />
      <path d="M44 8v14l-3.5-3L37 22V8z" fill="#8c2f2f" />
      <path d="M44 8v14l-3.5-3V8z" fill="#a83a3a" />
    </svg>
  );
}

// Restored banner art from before the forest theme: dashed branch trail,
// nodes, and soft motif shapes behind the bar content, tinted per theme
// via --banner-trail / --banner-motif / --banner-motif-alt.
function BannerArt() {
  return (
    <svg className="banner-art" viewBox="0 0 1200 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path className="banner-trail" d="M-10 132 C 240 118, 480 140, 720 126 S 1020 116, 1210 130" fill="none" strokeWidth="3" strokeDasharray="8 9" strokeLinecap="round" />
      <circle className="banner-node" cx="240" cy="126" r="5" />
      <circle className="banner-node" cx="720" cy="126" r="5" />
      <circle className="banner-node-ring" cx="980" cy="121" r="4.5" />
    </svg>
  );
}

const ICONS = {
  recipe: (
    <svg viewBox="0 0 96 96" aria-hidden="true">
      <defs>
        <radialGradient id="ic-recipe-bg" cx=".38" cy=".3" r=".95">
          <stop offset="0" stopColor="#e2f0dd" /><stop offset="1" stopColor="#b7d3b4" />
        </radialGradient>
        <linearGradient id="ic-cloche" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2a05c" /><stop offset=".55" stopColor="#e07b39" /><stop offset="1" stopColor="#c75a24" />
        </linearGradient>
        <radialGradient id="ic-knob" cx=".35" cy=".3" r=".9">
          <stop offset="0" stopColor="#ffe08a" /><stop offset="1" stopColor="#c9931a" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="46" fill="url(#ic-recipe-bg)" />
      <ellipse cx="48" cy="76" rx="30" ry="4.5" fill="#5b8a5b" opacity=".28" />
      <path d="M30 24c6-7 15-7 21-2 5 4 12 3 16-2" fill="none" stroke="#7ba67e" strokeWidth="4" strokeLinecap="round" opacity=".85" />
      <path d="M20 68a28 25 0 0 1 56 0z" fill="url(#ic-cloche)" />
      <path d="M29 62a21 18 0 0 1 9-15c2.4-1.6 5 .6 4 3.2A26 22 0 0 0 36 64c-1 2.8-5.6 2.6-7-2z" fill="#ffd9ae" opacity=".75" />
      <rect x="44.5" y="38" width="7" height="6" rx="2" fill="#a87f14" />
      <circle cx="48" cy="35" r="6.5" fill="url(#ic-knob)" />
      <circle cx="45.8" cy="32.8" r="2" fill="#fff3c4" />
      <rect x="14" y="68" width="68" height="6" rx="3" fill="#f7ecd2" />
      <path d="M18 74h60l-5 5H23z" fill="#c75a24" />
    </svg>
  ),
  rise: (
    <svg viewBox="0 0 96 96" aria-hidden="true">
      <defs>
        <radialGradient id="ic-rise-bg" cx=".38" cy=".3" r=".95">
          <stop offset="0" stopColor="#fdf3d3" /><stop offset="1" stopColor="#f0dc9f" />
        </radialGradient>
        <linearGradient id="ic-leaf-l" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#2e8b3a" /><stop offset="1" stopColor="#57b84e" />
        </linearGradient>
        <linearGradient id="ic-leaf-r" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#1f7a2e" /><stop offset="1" stopColor="#43a047" />
        </linearGradient>
        <linearGradient id="ic-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5a2b" /><stop offset="1" stopColor="#5f3a17" />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="46" fill="url(#ic-rise-bg)" />
      <ellipse cx="48" cy="80" rx="27" ry="4" fill="#a87f14" opacity=".22" />
      <path d="M48 72c0-12 1-22 5-31" fill="none" stroke="#2e8b3a" strokeWidth="5" strokeLinecap="round" />
      <path d="M50 52C38 54 27 46 24 31c14-3 25 5 26 21z" fill="url(#ic-leaf-l)" />
      <path d="M49 50C42 43 34 38 27 35" fill="none" stroke="#cdeac0" strokeWidth="2.6" strokeLinecap="round" opacity=".8" />
      <path d="M53 44c1-15 11-25 26-26 1 15-9 26-26 26z" fill="url(#ic-leaf-r)" />
      <path d="M55 42c6-8 13-14 21-18" fill="none" stroke="#cdeac0" strokeWidth="2.6" strokeLinecap="round" opacity=".85" />
      <path d="M22 78c6-8 15-12 26-12s20 4 26 12c-7 4-16 6-26 6s-19-2-26-6z" fill="url(#ic-soil)" />
      <ellipse cx="38" cy="74" rx="7" ry="2.6" fill="#a9713d" opacity=".8" />
      <circle cx="60" cy="76" r="1.8" fill="#c99a5b" /><circle cx="46" cy="79" r="1.5" fill="#c99a5b" />
    </svg>
  ),
  drinks: (
    <svg viewBox="0 0 96 96" aria-hidden="true">
      <defs>
        <radialGradient id="ic-drinks-bg" cx=".38" cy=".3" r=".95">
          <stop offset="0" stopColor="#fbe3d2" /><stop offset="1" stopColor="#efc09e" />
        </radialGradient>
        <linearGradient id="ic-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dff3f0" /><stop offset="1" stopColor="#a9d8d2" />
        </linearGradient>
        <linearGradient id="ic-drink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6c453" /><stop offset="1" stopColor="#dd8a1d" />
        </linearGradient>
        <radialGradient id="ic-olive" cx=".35" cy=".3" r=".9">
          <stop offset="0" stopColor="#a9c94e" /><stop offset="1" stopColor="#5f7d1e" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="46" fill="url(#ic-drinks-bg)" />
      <ellipse cx="48" cy="84" rx="20" ry="3.6" fill="#b3542e" opacity=".22" />
      <path d="M58 30l18-18" stroke="#d9a441" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M18 26h60L48 56z" fill="url(#ic-glass)" opacity=".92" />
      <path d="M27 32h42L48 52.5z" fill="url(#ic-drink)" />
      <path d="M33 32l12 13-4 2L30 35z" fill="#ffe1a0" opacity=".65" />
      <ellipse cx="48" cy="26" rx="30" ry="4.6" fill="#eefaf7" />
      <ellipse cx="48" cy="26" rx="30" ry="4.6" fill="none" stroke="#8fc4bd" strokeWidth="2" />
      <path d="M48 56v20" stroke="#8fc4bd" strokeWidth="5" strokeLinecap="round" />
      <path d="M45 58v16" stroke="#dff3f0" strokeWidth="2" strokeLinecap="round" />
      <ellipse cx="48" cy="80" rx="17" ry="4.6" fill="url(#ic-glass)" stroke="#8fc4bd" strokeWidth="1.6" />
      <circle cx="57" cy="27" r="7.5" fill="url(#ic-olive)" />
      <circle cx="67" cy="19" r="7" fill="url(#ic-olive)" />
      <circle cx="54.6" cy="24.4" r="2.2" fill="#eef7c8" />
      <circle cx="64.8" cy="16.6" r="2" fill="#eef7c8" />
    </svg>
  ),
  bread: (
    <svg viewBox="0 0 96 96" aria-hidden="true">
      <defs>
        <radialGradient id="ic-bread-bg" cx=".38" cy=".3" r=".95">
          <stop offset="0" stopColor="#e2f0dd" /><stop offset="1" stopColor="#b7d3b4" />
        </radialGradient>
        <radialGradient id="ic-boule" cx=".4" cy=".32" r=".95">
          <stop offset="0" stopColor="#f0b45e" /><stop offset=".6" stopColor="#dd8f36" /><stop offset="1" stopColor="#b96a1e" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="46" fill="url(#ic-bread-bg)" />
      <ellipse cx="48" cy="78" rx="31" ry="4.6" fill="#5b8a5b" opacity=".28" />
      <ellipse cx="48" cy="55" rx="33" ry="24" fill="url(#ic-boule)" />
      <path d="M17 62c8 10 19 15 31 15s23-5 31-15c-2 11-15 19-31 19S19 73 17 62z" fill="#a55c17" opacity=".55" />
      <path d="M28 40c11 3 29 3 40 0-4 5-12 8-20 8s-16-3-20-8z" fill="#f7d9a0" opacity=".55" />
      <g stroke="#fbeed3" strokeWidth="7" strokeLinecap="round">
        <path d="M31 41l34 24" />
        <path d="M65 41L31 65" />
      </g>
      <g stroke="#e8c88f" strokeWidth="2" strokeLinecap="round" opacity=".9">
        <path d="M33 39l32 23" /><path d="M63 39L31 62" />
      </g>
      <g fill="#fff6e0" opacity=".85">
        <circle cx="36" cy="38" r="1.7" /><circle cx="52" cy="35" r="1.5" /><circle cx="62" cy="44" r="1.6" />
        <circle cx="42" cy="70" r="1.5" /><circle cx="58" cy="69" r="1.7" /><circle cx="28" cy="54" r="1.4" />
        <circle cx="68" cy="57" r="1.4" /><circle cx="48" cy="44" r="1.3" />
      </g>
    </svg>
  ),
  shopping: (
    <svg viewBox="0 0 96 96" aria-hidden="true">
      <defs>
        <radialGradient id="ic-shopping-bg" cx=".38" cy=".3" r=".95">
          <stop offset="0" stopColor="#fdeeda" /><stop offset="1" stopColor="#f3cf9f" />
        </radialGradient>
        <linearGradient id="ic-basket" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3d8a52" /><stop offset="1" stopColor="#1e5631" />
        </linearGradient>
        <radialGradient id="ic-apple" cx=".35" cy=".3" r=".95">
          <stop offset="0" stopColor="#f28b82" /><stop offset="1" stopColor="#c0392b" />
        </radialGradient>
        <linearGradient id="ic-baguette" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0b45e" /><stop offset="1" stopColor="#c47b24" />
        </linearGradient>
      </defs>
      <circle cx="48" cy="48" r="46" fill="url(#ic-shopping-bg)" />
      <ellipse cx="48" cy="84" rx="28" ry="4" fill="#a87f14" opacity=".22" />
      <path d="M62 44l14-22c1.6-2.6 5.4-1 4.6 2L70 48z" fill="url(#ic-baguette)" />
      <path d="M68 34l5 3M72 27l5 3" stroke="#fbeed3" strokeWidth="3" strokeLinecap="round" />
      <circle cx="38" cy="42" r="11" fill="url(#ic-apple)" />
      <path d="M38 32c0-4 2-7 6-8" fill="none" stroke="#5f3a17" strokeWidth="3" strokeLinecap="round" />
      <path d="M44 25c5-3 10-1 12 3-4 3-10 2-12-3z" fill="#43a047" />
      <circle cx="34" cy="38" r="3" fill="#ffd9d2" opacity=".85" />
      <circle cx="56" cy="44" r="9" fill="#f6c453" />
      <circle cx="53" cy="41" r="2.6" fill="#ffe9b0" />
      <path d="M14 50h68l-6 26a6 6 0 0 1-6 5H27a6 6 0 0 1-6-5z" fill="url(#ic-basket)" />
      <g stroke="#bfe3c8" strokeWidth="3.4" strokeLinecap="round" opacity=".75">
        <path d="M28 56l3 18M42 56l1 18M56 56l-1 18M69 56l-4 18" />
      </g>
      <rect x="12" y="46" width="72" height="8" rx="4" fill="#17452a" />
      <rect x="12" y="46" width="72" height="3.4" rx="1.7" fill="#57b84e" opacity=".7" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 96 96" aria-hidden="true">
      <defs>
        <radialGradient id="ic-settings-bg" cx=".38" cy=".3" r=".95">
          <stop offset="0" stopColor="#fbe7ae" /><stop offset="1" stopColor="#f0cd72" />
        </radialGradient>
        <radialGradient id="ic-knob-o" cx=".35" cy=".3" r=".95">
          <stop offset="0" stopColor="#ffb27a" /><stop offset="1" stopColor="#d96f32" />
        </radialGradient>
        <radialGradient id="ic-knob-g" cx=".35" cy=".3" r=".95">
          <stop offset="0" stopColor="#3d8a52" /><stop offset="1" stopColor="#17452a" />
        </radialGradient>
      </defs>
      <circle cx="48" cy="48" r="46" fill="url(#ic-settings-bg)" />
      <g strokeLinecap="round" strokeWidth="9">
        <path d="M20 30h56" stroke="#1e5631" />
        <path d="M20 48h56" stroke="#d96f32" />
        <path d="M20 66h56" stroke="#1e5631" />
      </g>
      <g strokeLinecap="round" strokeWidth="3" opacity=".5">
        <path d="M22 27.5h52" stroke="#7fb98d" />
        <path d="M22 45.5h52" stroke="#ffb27a" />
        <path d="M22 63.5h52" stroke="#7fb98d" />
      </g>
      <circle cx="64" cy="30" r="10.5" fill="#fdf6e0" />
      <circle cx="64" cy="30" r="7" fill="url(#ic-knob-o)" />
      <circle cx="61.6" cy="27.6" r="2.2" fill="#ffe9d2" />
      <circle cx="34" cy="48" r="10.5" fill="url(#ic-knob-g)" />
      <circle cx="30.8" cy="44.8" r="2.6" fill="#bfe3c8" />
      <circle cx="60" cy="66" r="10.5" fill="#fdf6e0" />
      <circle cx="60" cy="66" r="7" fill="url(#ic-knob-o)" />
      <circle cx="57.6" cy="63.6" r="2.2" fill="#ffe9d2" />
    </svg>
  ),
};

const NAV = [
  { id: 'recipe', label: 'Recipes', href: '/', match: (p) => !p.startsWith('/rise') && !p.startsWith('/drinks') && !p.startsWith('/bread') && !p.startsWith('/shopping') && !p.startsWith('/settings') },
  { id: 'rise', label: 'Rise', href: '/rise', match: (p) => p.startsWith('/rise') },
  { id: 'drinks', label: 'Drinks', href: '/drinks', match: (p) => p.startsWith('/drinks') },
  { id: 'bread', label: 'Bread', href: '/bread', match: (p) => p.startsWith('/bread') },
  { id: 'shopping', label: 'Shopping', href: '/shopping', match: (p) => p.startsWith('/shopping') },
  { id: 'settings', label: 'Settings', href: '/settings', match: (p) => p.startsWith('/settings') || p.startsWith('/admin') },
];

export default function Banner() {
  const pathname = usePathname() || '/';
  return (
    <header className="banner" aria-label="Recipe Branches">
      <BannerArt />
      <div className="banner-inner">
        <a className="banner-brand" href="/">
          <BookLogo />
          <span className="banner-text">
            <strong>Recipe Branches</strong>
            <span>Cook it. Branch it. Keep what worked.</span>
          </span>
        </a>
        <nav className="banner-nav" aria-label="Kitchen sites">
          {NAV.map((item) => {
            const current = item.match(pathname);
            return (
              <a key={item.id} className={current ? 'banner-icon current' : 'banner-icon'}
                href={item.href} aria-current={current ? 'page' : undefined} title={item.label}>
                {ICONS[item.id]}
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
