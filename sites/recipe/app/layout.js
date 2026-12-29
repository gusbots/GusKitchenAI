import './globals.css';
import Banner from '../components/Banner.js';
import ThemeSwitcher from '../components/ThemeSwitcher.js';
import TreePanel from '../components/TreePanel.js';
import DragScroll from '../components/DragScroll.js';

export const metadata = {
  title: 'Recipe Branches',
  description: 'Cook it. Branch it. Keep what worked. No stories, no pop-ups — just the recipe.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="forest" data-layout="kitchen" suppressHydrationWarning>
      <body>
        <Banner />
        <main>
          {/* Banner icon nav is THE navigation (QA 2026-12-29: the old
              text nav duplicated it). Add recipe lives on Recipes home;
              Sign in / API live in Settings. */}
          <ThemeSwitcher showPickers={false} />
          {children}
          <footer className="muted" style={{ marginTop: 40, fontSize: 14 }}>
            No ads. No stories. Just the recipe. Sponsored ingredient slots are always labeled.
          </footer>
        </main>
        <TreePanel />
        <DragScroll />
      </body>
    </html>
  );
}
