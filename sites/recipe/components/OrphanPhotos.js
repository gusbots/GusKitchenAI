'use client';
import { useEffect, useState } from 'react';

// Photo cleanup, grouped so it is always clear what is safe to touch:
// - Duplicate copies: identical to a photo a recipe already uses. The
//   linked original stays; only the extra copy can be deleted/relinked.
// - Unlinked: no recipe points at them and they copy nothing linked.
// - Linked: shown for reference only, with the recipe using each one.
//   They can never be deleted from here.
export default function OrphanPhotos() {
  const [data, setData] = useState(null);
  const [choice, setChoice] = useState({});
  const [message, setMessage] = useState('');

  async function load() {
    const res = await fetch('/api/admin/photos');
    setData(await res.json().catch(() => ({})));
  }
  useEffect(() => { load(); }, []);

  async function remove(file) {
    if (!window.confirm(`Delete this unlinked photo permanently?\n${file}`)) return;
    const res = await fetch('/api/admin/photos', {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file }),
    });
    const body = await res.json().catch(() => ({}));
    setMessage(res.ok ? `Deleted ${file}.` : body.error || 'Delete failed.');
    load();
  }

  async function relink(file) {
    const nodeId = choice[file];
    if (!nodeId) { setMessage('Pick a recipe version first.'); return; }
    const res = await fetch('/api/admin/photos', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file, nodeId: Number(nodeId) }),
    });
    const body = await res.json().catch(() => ({}));
    setMessage(res.ok ? `Relinked to “${body.node.name}”.` : body.error || 'Relink failed.');
    load();
  }

  if (data === null) return <p className="muted">Loading…</p>;
  const { linked = [], duplicates = [], orphans = [], nodes = [] } = data;
  const linkedByFile = Object.fromEntries(linked.map((f) => [f.file, f]));

  function meta(o) {
    return (
      <div className="muted" style={{ fontSize: 13, wordBreak: 'break-all' }}>
        {o.file}<br />
        {(o.size / 1024).toFixed(0)} KB · {new Date(o.modified).toLocaleString()}
      </div>
    );
  }

  function actions(o) {
    return (
      <div className="orphan-actions">
        <label>
          Relink to
          <select value={choice[o.file] || ''} onChange={(e) => setChoice({ ...choice, [o.file]: e.target.value })}>
            <option value="">Choose a version…</option>
            {nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.recipe_title} — {n.name}{n.photo ? ' (has photo, will replace)' : ''}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="secondary" onClick={() => relink(o.file)}>Relink photo</button>
        <button type="button" className="danger" onClick={() => remove(o.file)}>Delete photo</button>
      </div>
    );
  }

  return (
    <div>
      {message && <p role="status">{message}</p>}

      <h3>Duplicate copies of linked photos ({duplicates.length})</h3>
      <p className="muted">
        These look like photos already on recipes because they are identical
        copies — the same picture was uploaded twice. The copy a recipe uses
        is kept; deleting here removes only the extra copy.
      </p>
      {duplicates.length === 0 && <p>No duplicate copies.</p>}
      <div className="orphan-grid">
        {duplicates.map((o) => {
          const original = linkedByFile[o.duplicateOf];
          const usedBy = original?.linkedTo?.map((n) => `${n.recipe_title} — ${n.name}`).join(', ');
          return (
            <div key={o.file} className="orphan-card">
              <img src={o.url} alt={`Duplicate copy ${o.file}`} />
              <p><span className="badge">Duplicate copy</span></p>
              <p className="muted" style={{ fontSize: 14 }}>
                Identical to <strong>{o.duplicateOf}</strong>
                {usedBy ? <> used by <strong>{usedBy}</strong></> : null}.
              </p>
              {meta(o)}
              {actions(o)}
            </div>
          );
        })}
      </div>

      <h3>Unlinked photos ({orphans.length})</h3>
      <p className="muted">
        No recipe points at these, and they are not copies of a linked photo —
        replaced photos and uploads from adds that didn&apos;t save.
      </p>
      {orphans.length === 0 && <p>No unlinked photos.</p>}
      <div className="orphan-grid">
        {orphans.map((o) => (
          <div key={o.file} className="orphan-card">
            <img src={o.url} alt={`Unlinked upload ${o.file}`} />
            {o.duplicateOf && (
              <p className="muted" style={{ fontSize: 14 }}>
                Duplicate of unlinked <strong>{o.duplicateOf}</strong>.
              </p>
            )}
            {meta(o)}
            {actions(o)}
          </div>
        ))}
      </div>

      <h3>Linked photos ({linked.length})</h3>
      <p className="muted">
        In use by a recipe — listed only so you can see what is kept.
        These cannot be deleted here.
      </p>
      <div className="orphan-grid">
        {linked.map((o) => (
          <div key={o.file} className="orphan-card">
            <img src={o.url} alt={`Linked photo ${o.file}`} />
            <p><span className="badge">Linked</span></p>
            <p className="muted" style={{ fontSize: 14 }}>
              Used by <strong>{o.linkedTo.map((n) => `${n.recipe_title} — ${n.name}`).join(', ')}</strong>
            </p>
            {meta(o)}
          </div>
        ))}
      </div>
    </div>
  );
}
