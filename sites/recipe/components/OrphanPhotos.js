'use client';
import { useEffect, useState } from 'react';

// Lists uploads no recipe points at (replaced photos, failed adds) with
// delete (confirm first) and relink-to-a-version options.
export default function OrphanPhotos() {
  const [orphans, setOrphans] = useState(null);
  const [nodes, setNodes] = useState([]);
  const [choice, setChoice] = useState({});
  const [message, setMessage] = useState('');

  async function load() {
    const res = await fetch('/api/admin/photos');
    const data = await res.json().catch(() => ({}));
    setOrphans(data.orphans || []);
    setNodes(data.nodes || []);
  }
  useEffect(() => { load(); }, []);

  async function remove(file) {
    if (!window.confirm(`Delete this unlinked photo permanently?\n${file}`)) return;
    const res = await fetch('/api/admin/photos', {
      method: 'DELETE', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file }),
    });
    const data = await res.json().catch(() => ({}));
    setMessage(res.ok ? `Deleted ${file}.` : data.error || 'Delete failed.');
    load();
  }

  async function relink(file) {
    const nodeId = choice[file];
    if (!nodeId) { setMessage('Pick a recipe version first.'); return; }
    const res = await fetch('/api/admin/photos', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ file, nodeId: Number(nodeId) }),
    });
    const data = await res.json().catch(() => ({}));
    setMessage(res.ok ? `Relinked to “${data.node.name}”.` : data.error || 'Relink failed.');
    load();
  }

  if (orphans === null) return <p className="muted">Loading…</p>;
  return (
    <div>
      {message && <p role="status">{message}</p>}
      {orphans.length === 0 && <p>No unlinked photos. Every upload is used by a recipe.</p>}
      <div className="orphan-grid">
        {orphans.map((o) => (
          <div key={o.file} className="orphan-card">
            <img src={o.url} alt={`Unlinked upload ${o.file}`} />
            <div className="muted" style={{ fontSize: 13, wordBreak: 'break-all' }}>
              {o.file}<br />
              {(o.size / 1024).toFixed(0)} KB · {new Date(o.modified).toLocaleString()}
            </div>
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
          </div>
        ))}
      </div>
    </div>
  );
}
