'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import CookDock from './CookDock.js';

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

/** Floating Tree button + right slide-in panel.
 * Only on a recipe page, and only that recipe's tree (main + its branches). */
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

  // No recipe selected -> no Tree button, but cooking icons still show
  // in the same corner stack. The spacer reserves the Tree button's
  // exact space so the icons stay in the SAME position on every page
  // instead of dropping down when Tree is not visible (2027-01-01).
  if (!currentId) {
    return (
      <div className="corner-stack">
        <CookDock />
        <div className="tree-fab-spacer" aria-hidden="true" />
      </div>
    );
  }

  const current = nodes ? nodes.find((n) => n.id === currentId) : null;
  const treeNodes = current ? nodes.filter((n) => n.recipe_id === current.recipe_id) : [];

  return (
    <>
      <div className="corner-stack">
        <CookDock />
        <button type="button" className="tree-fab" onClick={() => setOpen(true)} aria-label="Open recipe tree">
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21v-6M12 15c0-2-1.5-3-3.5-4M12 13c0-2 1.5-3 3.5-4" fill="none" stroke="#7a4a21" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="12" cy="6.5" r="4.2" fill="#43a047" />
          <circle cx="7" cy="9.5" r="3" fill="#66bb6a" />
          <circle cx="17" cy="9.5" r="3" fill="#2e7d32" />
          <circle cx="10" cy="5" r="1" fill="#a5d6a7" />
          <circle cx="15" cy="8" r="1" fill="#a5d6a7" />
        </svg>{' '}Tree
        </button>
      </div>
      {open && (
        <div className="tree-panel-backdrop" onClick={() => setOpen(false)}>
          <aside className="tree-panel" onClick={(e) => e.stopPropagation()} aria-label="Recipe family tree">
            <div className="tree-panel-head">
              <strong>Recipe tree</strong>
              <button type="button" className="secondary" onClick={() => setOpen(false)}>Close ✕</button>
            </div>
            {!nodes && <p className="muted">Loading tree…</p>}
            {current && (
              <section>
                <h3>{current.recipe_title}</h3>
                <Branch
                  nodes={treeNodes}
                  parentId={null}
                  depth={0}
                  currentId={currentId}
                  onNavigate={() => setOpen(false)}
                />
              </section>
            )}
            <p className="muted" style={{ fontSize: 14 }}>
              Tap any version to open it. Colors show branch generations.
            </p>
          </aside>
        </div>
      )}
    </>
  );
}
