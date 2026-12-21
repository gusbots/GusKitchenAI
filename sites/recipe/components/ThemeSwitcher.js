'use client';
import { useEffect, useState } from 'react';

export const THEMES = [
  { id: 'green', name: 'Current green' },
  { id: 'bakery', name: 'Warm bakery' },
  { id: 'minimal', name: 'Clean minimal' },
  { id: 'dark', name: 'Dark kitchen' },
  { id: 'editorial', name: 'Editorial cookbook' },
  { id: 'tropical', name: 'Brazilian tropical' },
];

export default function ThemeSwitcher() {
  const [theme, setTheme] = useState('green');
  useEffect(() => {
    const saved = localStorage.getItem('recipe-branches-theme');
    if (saved) { setTheme(saved); document.documentElement.dataset.theme = saved; }
  }, []);
  function choose(id) {
    setTheme(id);
    document.documentElement.dataset.theme = id;
    localStorage.setItem('recipe-branches-theme', id);
  }
  return (
    <label className="theme-switcher">
      Theme{' '}
      <select value={theme} onChange={(e) => choose(e.target.value)} aria-label="Theme">
        {THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
    </label>
  );
}
