'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

const DEPTH_COLORS = ['#2e7d32', '#e8a33d', '#4a90d9', '#b3548f', '#7a6fd0'];
const VERDICT_ICON = { better: '▲ better', same: '= same', worse: '▼ worse' };

function Branch({ nodes, parentId, depth, currentId, onNavigate }) {
  const children = nodes.filter((n) => (n.parent_id ?? null) === parentId);
  if (!children.length) return null;
  return (
    <ul className="tree-panel-list">
      {children.map((node) => (
        <li key={node.id}>
          <a
            href={`/recipe/${node.id}`}
            onClick={onNavigate}
            className={`tree-panel-node${node.id === currentId ? ' current' : ''}`}
            style={{ borderLeftColor: DEPTH_COLORS[Math.min(depth, 4)] }}
          >
            <span className="tree-panel-dot" style={{ background: DEPTH_COLORS[Math.min(depth, 4)] }} />
            <span className="tree-panel-name">{node.name}</span>
            {node.verdict && <span className={`tree-panel-verdict verdict-${node.verdict}`}>{VERDICT_ICON[node.verdict]}</span>}
            {node.rating ? <span className="tree-panel-rating">★{node.rating}</span> : null}
          </a>
          <Branch nodes={nodes} parentId={node.id} depth={depth + 1} currentId={currentId} onNavigate={onNavigate} />
        </li>
      ))}
    </ul>
  );
}

/** Floating Tree button + right slide-in panel: colorful, tappable family tree. */
export default function TreePanel() {
  const [open, setOpen] = useState(false);
  const [nodes, setNodes] = useState(null);
  const pathname = usePathname();
  const currentId = pathname?.startsWith('/recipe/') ? Number(pathname.split('/')[2]) : null;

  useEffect(() => {
    if (!open || nodes) return;
    fetch('/api/nodes')
      .then((r) => r.json())
      .then((d) => setNodes(d.nodes || []))
      .catch(() => setNodes([]));
  }, [open, nodes]);

  const recipes = nodes
    ? [...new Map(nodes.map((n) => [n.recipe_id, n.recipe_title])).entries()]
    : [];

  return (
    <>
      <button type="button" className="tree-fab" onClick={() => setOpen(true)} aria-label="Open recipe tree">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <circle cx="6" cy="5" r="2.4" fill="currentColor" stroke="none" />
          <circle cx="18" cy="7" r="2.4" fill="currentColor" stroke="none" />
          <circle cx="12" cy="19" r="2.4" fill="currentColor" stroke="none" />
          <path d="M6 7.5 C6 13, 12 12, 12 16.5" />
          <path d="M18 9.5 C18 14, 12 13, 12 16.5" />
        </svg>{' '}Tree
      </button>
      {open && (
        <div className="tree-panel-backdrop" onClick={() => setOpen(false)}>
          <aside className="tree-panel" onClick={(e) => e.stopPropagation()} aria-label="Recipe family tree">
            <div className="tree-panel-head">
              <strong>Recipe tree</strong>
              <button type="button" className="secondary" onClick={() => setOpen(false)}>Close ✕</button>
            </div>
            {!nodes && <p className="muted">Loading tree…</p>}
            {nodes && recipes.map(([recipeId, title]) => (
              <section key={recipeId}>
                <h3>{title}</h3>
                <Branch
                  nodes={nodes.filter((n) => n.recipe_id === recipeId)}
                  parentId={null}
                  depth={0}
                  currentId={currentId}
                  onNavigate={() => setOpen(false)}
                />
              </section>
            ))}
            <p className="muted" style={{ fontSize: 14 }}>
              Tap any version to open it. Colors show branch generations.
            </p>
          </aside>
        </div>
      )}
    </>
  );
}
