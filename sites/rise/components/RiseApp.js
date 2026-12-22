'use client';
import { useEffect, useState } from 'react';
import { PRESETS } from '../lib/presets.js';

export default function RiseApp() {
  const [batches, setBatches] = useState([]);
  const [selected, setSelected] = useState(null);
  const [help, setHelp] = useState(false);

  async function load() {
    const r = await fetch('/api/batches');
    const data = await r.json();
    setBatches(data.batches || []);
    if (!selected && data.batches?.length) setSelected(data.batches[0].id);
  }
  useEffect(() => { load(); }, []);

  async function start(key) {
    const r = await fetch('/api/batches', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preset: key }),
    });
    const data = await r.json();
    setSelected(data.batch.id); setHelp(false); load();
  }
  async function act(id) {
    await fetch('/api/batches', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    load();
  }
  async function remove(id) {
    await fetch(`/api/batches?id=${id}`, { method: 'DELETE' });
    setSelected(null); load();
  }

  const batch = batches.find((b) => b.id === selected) || batches[0];
  const preset = batch ? PRESETS[batch.preset] : null;
  const step = preset ? preset.steps[batch.step] : null;

  return (
    <div>
      <h1>🌱 Rise</h1>
      <p className="sub">Sprouts, ferments &amp; bread — everything alive on your counter.</p>

      <div className="starters">
        {Object.entries(PRESETS).map(([key, p]) => (
          <button key={key} className="starter" onClick={() => start(key)}>
            <span className="starter-icon">{p.icon}</span> Start {p.name}
          </button>
        ))}
      </div>

      {batches.length === 0 && (
        <p className="empty">No jars yet. Start your first one above — radish is the fastest win.</p>
      )}

      <div className="jars">
        {batches.map((b) => (
          <button key={b.id} className={`jar ${batch && b.id === batch.id ? 'on' : ''}`}
            onClick={() => { setSelected(b.id); setHelp(false); }}>
            <b>{PRESETS[b.preset].icon} {b.name}</b>
            <div className="meta">
              {b.finished ? 'Finished 🎉' : PRESETS[b.preset].steps[b.step].label}
              {b.cycle > 1 ? ` · cycle ${b.cycle}` : ''}
            </div>
            {b.due_at && !b.finished && (
              <div className="due">Next: {new Date(b.due_at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}</div>
            )}
          </button>
        ))}
      </div>

      {batch && preset && step && (
        <>
          <div className="path">
            {preset.steps.map((s, i) => (
              <div key={i} className={`step ${batch.finished || i < batch.step ? 'done' : i === batch.step ? 'now' : ''}`}>
                <div className="ic">{batch.finished || i < batch.step ? '✓' : s.icon}</div>
                <span>{s.label}</span>
              </div>
            ))}
          </div>

          <div className="now-card">
            <div className="jarvis"><div className="water" /><div className="sprout">{preset.icon}</div></div>
            <div className="now-text">
              <h3>{batch.finished ? 'All done 🎉' : `Now: ${step.title}`}</h3>
              <p>{batch.finished ? 'Harvested and logged. Start the next jar whenever you like.' : step.text}</p>
              {step.repeat && !batch.finished && (
                <p className="meta">Rinse {batch.repeats_done + 1} of {step.repeat}</p>
              )}
            </div>
            <div className="now-actions">
              {!batch.finished && <button className="btn" onClick={() => act(batch.id)}>{step.action}</button>}
              <button className="btn ghost" onClick={() => setHelp(!help)}>ⓘ Is this normal?</button>
              <button className="btn danger" onClick={() => remove(batch.id)}>Delete jar</button>
            </div>
          </div>

          {help && (
            <div className="help">
              <h3>Is this normal? — {preset.name}</h3>
              <div className="cols">
                <div className="col good"><b>✅ Normal — relax</b>
                  <ul>{preset.good.map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div className="col bad"><b>🛑 Throw it out</b>
                  <ul>{preset.bad.map((x) => <li key={x}>{x}</li>)}</ul></div>
              </div>
              <p className="meta">Photos slot in here later, so you can compare with your actual jar.</p>
            </div>
          )}

          <div className="diary">
            <h3>Jar diary</h3>
            {batch.events.map((e) => (
              <p key={e.id} className="meta">
                {new Date(e.created_at + 'Z').toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })} — {e.text}
              </p>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
