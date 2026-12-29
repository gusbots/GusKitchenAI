// Rise section UI — ported from sites/rise (astro/rise) 2026-12-29.
// Friendly icon-step journey, distinct from the clean Recipes style.
// Talks to /api/rise/batches (its own rise.db). Rename added in the merge.
'use client';
import { useEffect, useState } from 'react';
import { PRESETS } from '../lib/rise/presets.js';

export default function RiseApp() {
  const [batches, setBatches] = useState([]);
  const [selected, setSelected] = useState(null);
  const [help, setHelp] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState('');

  async function load() {
    const r = await fetch('/api/rise/batches');
    const data = await r.json();
    setBatches(data.batches || []);
    if (!selected && data.batches?.length) setSelected(data.batches[0].id);
  }
  useEffect(() => { load(); }, []);

  async function start(key) {
    const r = await fetch('/api/rise/batches', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preset: key }),
    });
    const data = await r.json();
    setSelected(data.batch.id); setHelp(false); load();
  }
  async function act(id) {
    await fetch('/api/rise/batches', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    load();
  }
  async function rename(id) {
    await fetch('/api/rise/batches', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, name: newName }),
    });
    setRenaming(false); load();
  }
  async function remove(id) {
    await fetch(`/api/rise/batches?id=${id}`, { method: 'DELETE' });
    setSelected(null); load();
  }

  const batch = batches.find((b) => b.id === selected) || batches[0];
  const preset = batch ? PRESETS[batch.preset] : null;
  const step = preset ? preset.steps[batch.step] : null;

  function dueIn(iso) {
    const ms = new Date(iso) - Date.now();
    if (ms <= 0) return 'due now';
    const h = Math.floor(ms / 3600e3), m = Math.round((ms % 3600e3) / 60e3);
    return h >= 24 ? `in ${Math.floor(h / 24)}d ${h % 24}h` : h ? `in ${h}h ${m}m` : `in ${m}m`;
  }

  return (
    <div className="rise">
      <h1 className="rise-title">Rise</h1>
      <p className="rise-sub">Sprouts, ferments &amp; bread — everything alive on your counter.</p>

      <div className="rise-starters">
        {Object.entries(PRESETS).map(([key, p]) => (
          <button key={key} className="rise-starter" onClick={() => start(key)}>
            <span className="rise-starter-icon">{p.icon}</span> Start {p.name}
          </button>
        ))}
      </div>

      {batches.length === 0 && (
        <p className="rise-empty">No jars yet. Start your first one above — radish is the fastest win.</p>
      )}

      <div className="rise-jars">
        {batches.map((b) => (
          <button key={b.id} className={`rise-jar ${batch && b.id === batch.id ? 'on' : ''}`}
            onClick={() => { setSelected(b.id); setHelp(false); }}>
            <b>{PRESETS[b.preset].icon} {b.name}</b>
            <div className="rise-meta">
              {b.finished ? 'Finished 🎉' : PRESETS[b.preset].steps[b.step].label}
              {b.cycle > 1 ? ` · cycle ${b.cycle}` : ''}
            </div>
            {b.due_at && !b.finished && (
              <div className="rise-due">Next {dueIn(b.due_at)}: {new Date(b.due_at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</div>
            )}
          </button>
        ))}
      </div>

      {batch && preset && step && (
        <>
          <div className="rise-path">
            {preset.steps.map((s, i) => (
              <div key={i} className={`rise-step ${batch.finished || i < batch.step ? 'done' : i === batch.step ? 'now' : ''}`}>
                <div className="rise-ic">{batch.finished || i < batch.step ? '✓' : s.icon}</div>
                <span>{s.label}</span>
              </div>
            ))}
          </div>

          <div className="rise-now-card">
            <div className="rise-jarvis"><div className="rise-water" /><div className="rise-sprout">{preset.icon}</div></div>
            <div className="rise-now-text">
              <h3>{batch.finished ? 'All done 🎉' : `Now: ${step.title}`}</h3>
              <p>{batch.finished ? 'Harvested and logged. Start the next jar whenever you like.' : step.text}</p>
              {step.repeat && !batch.finished && (
                <p className="rise-meta">Rinse {batch.repeats_done + 1} of {step.repeat}</p>
              )}
            </div>
            <div className="rise-now-actions">
              {!batch.finished && <button className="rise-btn" onClick={() => act(batch.id)}>{step.action}</button>}
              <button className="rise-btn ghost" onClick={() => setHelp(!help)}>ⓘ Is this normal?</button>
              {renaming ? (
                <span className="rise-rename">
                  <input value={newName} onChange={(e) => setNewName(e.target.value)}
                    placeholder={batch.name} autoFocus maxLength={80} />
                  <button className="rise-btn" onClick={() => rename(batch.id)}>Save name</button>
                  <button className="rise-btn ghost" onClick={() => setRenaming(false)}>Cancel</button>
                </span>
              ) : (
                <button className="rise-btn ghost" onClick={() => { setNewName(batch.name); setRenaming(true); }}>Rename jar</button>
              )}
              <button className="rise-btn danger" onClick={() => remove(batch.id)}>Delete jar</button>
            </div>
          </div>

          {help && (
            <div className="rise-help">
              <h3>Is this normal? — {preset.name}</h3>
              <div className="rise-cols">
                <div className="rise-col good"><b>✅ Normal — relax</b>
                  <ul>{preset.good.map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div className="rise-col bad"><b>🛑 Throw it out</b>
                  <ul>{preset.bad.map((x) => <li key={x}>{x}</li>)}</ul></div>
              </div>
              <p className="rise-meta">Photos slot in here later, so you can compare with your actual jar.</p>
            </div>
          )}

          <div className="rise-diary">
            <h3>Jar diary</h3>
            {batch.events.map((e) => (
              <p key={e.id} className="rise-meta">
                {new Date(e.created_at + 'Z').toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} — {e.text}
              </p>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
