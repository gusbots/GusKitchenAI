'use client';
import { useEffect, useState } from 'react';

export const THEMES = [
  { id: 'forest', name: 'Forest green + gold (default)' },
  { id: 'green', name: 'Current green' },
  { id: 'bakery', name: 'Warm bakery' },
  { id: 'minimal', name: 'Clean minimal' },
  { id: 'dark', name: 'Dark kitchen' },
  { id: 'editorial', name: 'Editorial cookbook' },
  { id: 'tropical', name: 'Brazilian tropical' },
];

// Layout is separate from color theme, so any color can pair with any
// structure. Kitchen wide is the default: it fills a kitchen monitor,
// uses bigger touch targets, and spaces/colors the branch tree.
export const LAYOUTS = [
  { id: 'kitchen', name: 'Kitchen wide (touch)' },
  { id: 'classic', name: 'Classic centered' },
  { id: 'tree', name: 'Tree focus' },
  { id: 'cookbook', name: 'Cookbook cards' },
  { id: 'editorial', name: 'Editorial columns (NYT-style)' },
  { id: 'checklist', name: 'Checklist cook (tick ingredients)' },
  { id: 'facts', name: 'Facts first (BBC-style)' },
];

// Mounted in the root layout with showPickers={false} so the saved
// theme/layout apply on every page; the pickers themselves live in Settings.
export default function ThemeSwitcher({ showPickers = true }) {
  const [theme, setTheme] = useState('forest');
  const [layout, setLayout] = useState('kitchen');
  useEffect(() => {
    const savedTheme = localStorage.getItem('recipe-branches-theme-v2');
    if (savedTheme) { setTheme(savedTheme); document.documentElement.dataset.theme = savedTheme; }
    const savedLayout = localStorage.getItem('recipe-branches-layout') || 'kitchen';
    setLayout(savedLayout);
    document.documentElement.dataset.layout = savedLayout;
  }, []);
  function chooseTheme(id) {
    setTheme(id);
    document.documentElement.dataset.theme = id;
    localStorage.setItem('recipe-branches-theme-v2', id);
  }
  function chooseLayout(id) {
    setLayout(id);
    document.documentElement.dataset.layout = id;
    localStorage.setItem('recipe-branches-layout', id);
  }
  if (!showPickers) return null;
  return (
    <span className="theme-switcher settings-pickers">
      <label>
        Theme{' '}
        <select value={theme} onChange={(e) => chooseTheme(e.target.value)} aria-label="Theme">
          {THEMES.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </label>{' '}
      <label>
        Layout{' '}
        <select value={layout} onChange={(e) => chooseLayout(e.target.value)} aria-label="Layout">
          {LAYOUTS.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </label>
    </span>
  );
}
