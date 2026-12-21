import { diffIngredients } from '../lib/db.js';

export function Badges({ labels }) {
  if (!labels?.length) return null;
  return (
    <div className="badges">
      {labels.map((l) => <span key={l} className="badge">{l}</span>)}
    </div>
  );
}

export function Verdict({ node }) {
  if (!node.verdict) return null;
  const text = { better: 'Better', same: 'About the same', worse: 'Worse' }[node.verdict];
  return <span className={`verdict-${node.verdict}`}>{text}</span>;
}

export default function NodeCard({ node, parent, why, depth = 0 }) {
  const changes = parent ? diffIngredients(node, parent) : [];
  return (
    <div className={`node-card depth-${Math.min(depth, 4)}`}>
      <h4><a href={`/recipe/${node.id}`}>{node.name}</a></h4>
      {node.photo && <img src={node.photo} alt={node.name} className="node-photo" />}
      <div>
        <Verdict node={node} />
        {node.rating ? <span> · ★ {node.rating}/5</span> : null}
        {parent ? <span className="muted"> · branch of {parent.name}</span> : <span className="muted"> · main recipe</span>}
      </div>
      <Badges labels={node.labels} />
      {node.reason && <div className="reason-box"><span className="field-label">Why this branch</span>{node.reason}</div>}
      {node.note && <div className="note-box"><span className="field-label">Note</span>{node.note}</div>}
      {changes.length > 0 && (
        <ul className="diff">
          {changes.map((c, i) => <li key={i}>{c.text}</li>)}
        </ul>
      )}
      {why?.length > 0 && <div className="why">Why it matches: {why.join(' · ')}</div>}
      <div style={{ marginTop: 8 }}>
        <a href={`/recipe/${node.id}`}>Open</a>{' · '}
        <a href={`/cook/${node.id}`}>Cook mode</a>{' · '}
        <a href={`/branch/${node.id}`}>Branch this</a>{' · '}
        <a href={`/edit/${node.id}`}>Edit</a>
      </div>
    </div>
  );
}

/** Recursive family tree. */
export function Tree({ nodes, parentId = null, depth = 0 }) {
  const children = nodes.filter((n) => (n.parent_id ?? null) === parentId);
  if (!children.length) return null;
  return (
    <ul className="tree">
      {children.map((node) => (
        <li key={node.id}>
          <NodeCard node={node} parent={nodes.find((n) => n.id === node.parent_id)} depth={depth} />
          <Tree nodes={nodes} parentId={node.id} depth={depth + 1} />
        </li>
      ))}
    </ul>
  );
}
