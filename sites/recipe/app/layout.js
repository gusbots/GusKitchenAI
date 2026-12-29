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
          <div className="toolbar">
            <nav>
              <a href="/">Recipes</a>{' · '}<a href="/rise">Rise</a>{' · '}<a href="/drinks">Drinks</a>{' · '}<a href="/bread">Bread</a>{' · '}<a href="/new">Add recipe</a>{' · '}<a href="/settings">Settings</a>{' · '}<a href="/#sign-in">Sign in</a>{' · '}<a href="/api/recipes">API</a>
            </nav>
            <ThemeSwitcher showPickers={false} />
          </div>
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
