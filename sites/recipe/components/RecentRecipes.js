'use client';
import { useEffect, useState } from 'react';

/** Records that this recipe version was opened (on this device). */
export function RecordRecent({ id }) {
  useEffect(() => {
    try {
      const key = 'recipe-branches-recent';
      const list = JSON.parse(localStorage.getItem(key) || '[]').filter((x) => x !== id);
      list.unshift(id);
      localStorage.setItem(key, JSON.stringify(list.slice(0, 20)));
    } catch {}
  }, [id]);
  return null;
}

/** Last five opened recipes on this device, most recent first. */
export default function RecentRecipes() {
  const [recent, setRecent] = useState(null);

  useEffect(() => {
    let ids = [];
    try { ids = JSON.parse(localStorage.getItem('recipe-branches-recent') || '[]'); } catch {}
    if (!ids.length) { setRecent([]); return; }
    fetch('/api/nodes')
      .then((r) => r.json())
      .then((data) => {
        const byId = new Map((data.nodes || []).map((n) => [n.id, n]));
        setRecent(ids.map((id) => byId.get(id)).filter(Boolean).slice(0, 5));
      })
      .catch(() => setRecent([]));
  }, []);

  if (!recent || recent.length === 0) return null;
  return (
    <section>
      <h2>Recently opened</h2>
      <div className="recent-grid">
        {recent.map((node) => (
          <a key={node.id} className="recent-card" href={`/recipe/${node.id}`}>
            {node.photo
              ? <img src={node.photo} alt="" className="recent-photo" />
              : <span className="recent-photo recent-photo-empty" aria-hidden="true">{(node.recipe_title || node.name || '?').slice(0, 1)}</span>}
            <span className="recent-name">{node.name}</span>
            <span className="muted">{node.recipe_title}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
