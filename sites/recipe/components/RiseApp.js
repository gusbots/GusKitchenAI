// Rise section UI — visual recreation of Gustavo's Rise Space (2026-12-29).
// Talks to /api/rise/batches (its own rise.db). Inline SVG icons, no emoji.
'use client';
import { useEffect, useState } from 'react';
import { PRESETS } from '../lib/rise/presets.js';
import { RISE_HERO } from './rise-hero.js';

const KINDS = {
  broccoli: { accent: '#2e7d4f', icon: 'broccoli', tagline: 'Mild, green, the everyday jar', duration: '5–6 days' },
  radish: { accent: '#d94f5c', icon: 'sprout', tagline: 'Fast, pink-stemmed, with a kick', duration: '4–5 days' },
  kraut: { accent: '#b96a00', icon: 'cabbage', tagline: 'Cabbage, salt, patience', duration: '2–3 weeks' },
  starter: { accent: '#9a5f14', icon: 'starterJar', tagline: 'Feed, rise, bake, repeat', duration: 'A weekly rhythm' },
};

const PATHS = {
  sprout: 'M7 20h10M12 20v-9M12 11C12 7 9 4 5 4c0 4 3 7 7 7zm0 0c0-4 3-7 7-7 0 4-3 7-7 7z',
  leaf: 'M5 19C5 10 11 4 20 4c0 9-6 15-15 15zm0 0c3-6 7-10 12-12',
  leafy: 'M11 20A7 7 0 0 1 4 13c0-4 3-8 8-9 3-.6 6 0 8 0 0 2 .4 5-.5 8C18 17 15 20 11 20zm0 0c0-5 2-9 6-12',
  croissant: 'M5 15c-2-1-3-4-1-6 1-1 3-1 4 0M19 15c2-1 3-4 1-6-1-1-3-1-4 0M8 9c1-2 7-2 8 0 1 3 0 8-4 8S7 12 8 9zm4 0v8',
  bean: 'M12 3c4 0 7 4 7 9s-3 9-7 9-7-4-7-9 3-9 7-9zm0 0c-2 4-2 14 0 18',
  droplets: 'M12 3c3 4 6 7.5 6 11a6 6 0 1 1-12 0c0-3.5 3-7 6-11z',
  shower: 'M5 4h9l5 5M7 13v.01M12 13v.01M17 13v.01M7 18v.01M12 18v.01M17 18v.01M4 4h3',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 2v2M12 20v2M2 12h2M20 12h2M4.5 4.5l1.5 1.5M18 18l1.5 1.5M19.5 4.5L18 6M6 18l-1.5 1.5',
  wheat: 'M12 22V8M12 8C12 5 10 3 7 3c0 3 2 5 5 5zm0 0c0-3 2-5 5-5 0 3-2 5-5 5zm0 6c0-3-2-5-5-5 0 3 2 5 5 5zm0 0c0-3 2-5 5-5 0 3-2 5-5 5z',
  slice: 'M4 20L20 4M14 4h6v6M9 15l-3 3',
  package: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
  sparkles: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z',
  soup: 'M4 12h16a8 8 0 0 1-16 0zM8 8c0-2 2-2 2-4M13 8c0-2 2-2 2-4M3 12h18',
  fridge: 'M6 3h12v18H6zM6 10h12M9 6v2M9 13v3',
  moon: 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z',
  plus: 'M12 5v14M5 12h14',
  alarm: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 9v4l3 2M5 3L3 5M19 3l2 2',
  check: 'M4 12.5l5 5L20 6.5',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5v.01',
  undo: 'M8 5L4 9l4 4M4 9h9a7 7 0 0 1 0 14h-3',
  pencil: 'M16.5 4.5l3 3L8 19l-4 1 1-4z',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6',
  x: 'M6 6l12 12M18 6L6 18',
  basket: 'M5 9l4-5M19 9l-4-5M3 9h18l-2 11H5zM9 13v4M15 13v4',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  bubbles: 'M8 15a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM16 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  broccoli: 'M12 21v-6M12 15c-4 0-7-2.5-7-6a5 5 0 0 1 4-4.9A5.5 5.5 0 0 1 12 2a5.5 5.5 0 0 1 3 2.1A5 5 0 0 1 19 9c0 3.5-3 6-7 6zM9 21h6M12 15l-3-3M12 15l3-3',
  cabbage: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM12 21c-3-2-4.5-5-4.5-8S9 7 12 5c3 2 4.5 5 4.5 8S15 19 12 21zM4.5 10c2.5 1.5 12.5 1.5 15 0M4.5 16c2.5-1.5 12.5-1.5 15 0',
  starterJar: 'M7 4h10M8 4v3l-1 2v10a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V9l-1-2V4M7 15c2-1.5 3 1 5 0s3 1.5 5 0M10 18.5v.01M14 17.5v.01',
};

function Icon({ name, size = 22 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name] || PATHS.sprout} />
    </svg>
  );
}

function stepIcon(presetKey, label) {
  const l = label.toLowerCase();
  if (l.includes('seed')) return 'bean';
  if (l.includes('soak')) return 'droplets';
  if (l.includes('rinse')) return 'shower';
  if (l.includes('light')) return 'sun';
  if (l.includes('harvest')) return 'basket';
  if (l.includes('salt') || l.includes('pack')) return 'package';
  if (l.includes('bubbl')) return 'bubbles';
  if (l.includes('wait')) return 'moon';
  if (l.includes('taste')) return 'eye';
  if (l.includes('fridge') || l.includes('rest')) return 'fridge';
  if (l.includes('feed')) return 'wheat';
  if (l.includes('rise')) return 'sparkles';
  if (l.includes('bake')) return 'croissant';
  return KINDS[presetKey]?.icon || 'sprout';
}

/* Animated jar, viewBox 0 0 160 196 — contents change per kind/progress. */
function JarSvg({ presetKey, progress, stepIdx, finished }) {
  const accent = KINDS[presetKey].accent;
  const kind = PRESETS[presetKey].kind;
  const shoots = [46, 64, 80, 96, 114];
  const grow = 26 + progress * 74;
  const batterY = 168 - (stepIdx === 0 ? 34 : stepIdx === 1 ? 78 : stepIdx === 2 ? 88 : 44);
  return (
    <svg className="r-jar-svg" viewBox="0 0 160 196" width="150" height="184" role="img"
      aria-label={`${PRESETS[presetKey].name} jar`}>
      {/* lid with ridges */}
      <rect x="34" y="8" width="92" height="20" rx="7" fill={accent} />
      {[48, 64, 80, 96, 112].map((x) => (
        <line key={x} x1={x} y1="12" x2={x} y2="24" stroke="rgba(255,255,255,.55)" strokeWidth="4" strokeLinecap="round" />
      ))}
      {/* glass */}
      <path d="M38 34 h84 v132 a20 20 0 0 1 -20 20 H58 a20 20 0 0 1 -20 -20 z"
        fill="rgba(255,255,255,.45)" stroke={accent} strokeWidth="5" />
      <clipPath id={`jarclip-${presetKey}`}>
        <path d="M41 37 h78 v129 a17 17 0 0 1 -17 17 H58 a17 17 0 0 1 -17 -17 z" />
      </clipPath>
      <g clipPath={`url(#jarclip-${presetKey})`}>
        {kind === 'sprouts' && (
          <>
            {stepIdx <= 1 && <rect x="38" y="96" width="84" height="90" fill="#7fc8e8" opacity=".65" />}
            {shoots.map((x, i) => (
              <g key={x} className={`r-sway ${i % 3 === 1 ? 'r-sway2' : i % 3 === 2 ? 'r-sway3' : ''}`}>
                <path d={`M${x} 172 C ${x - 4} ${172 - grow * .6}, ${x + 4} ${172 - grow * .8}, ${x} ${172 - grow}`}
                  fill="none" stroke="#3f9e5f" strokeWidth="4.5" strokeLinecap="round" />
                <ellipse cx={x - 9} cy={172 - grow + 4} rx="11" ry="6" fill="#57b97c"
                  transform={`rotate(-32 ${x - 9} ${172 - grow + 4})`} />
                <ellipse cx={x + 9} cy={172 - grow + 4} rx="11" ry="6" fill="#2e7d4f"
                  transform={`rotate(32 ${x + 9} ${172 - grow + 4})`} />
              </g>
            ))}
            {shoots.map((x) => <circle key={`s${x}`} cx={x} cy="174" r="5" fill="#b5762a" />)}
          </>
        )}
        {kind === 'ferment' && (
          <>
            <rect x="38" y="58" width="84" height="128" fill="#f3d9a4" opacity=".8" />
            {[86, 112, 138, 162].map((y, i) => (
              <path key={y} d={`M38 ${y} q 14 -9 28 0 t 28 0 t 28 0 v14 h-84 z`}
                fill={i % 2 ? '#e8c47e' : '#f7e3b5'} opacity=".9" />
            ))}
            <path d="M58 78 q 22 -16 44 0 q -8 14 -22 14 q -14 0 -22 -14z" fill="#a8c686" opacity=".85" />
            {[58, 78, 98, 112].map((x, i) => (
              <circle key={x} className={`r-bubble b${i + 1}`} cx={x} cy="168" r={4 + (i % 3)}
                fill="rgba(255,255,255,.9)" />
            ))}
          </>
        )}
        {kind === 'starter' && (
          <>
            <rect x="38" y={batterY} width="84" height={186 - batterY} fill="#ecd9ae" />
            <ellipse cx="80" cy={batterY} rx="42" ry="9" fill="#f7ead0" />
            {[56, 74, 92, 106].map((x, i) => (
              <circle key={x} className={`r-bubble b${i + 1}`} cx={x} cy={Math.min(batterY + 46, 172)}
                r={3.5 + (i % 3)} fill="rgba(255,255,255,.85)" />
            ))}
            <rect x="36" y={stepIdx === 0 ? batterY - 4 : 128} width="88" height="9" fill="#e85d1f" />
          </>
        )}
        {/* glass shine */}
        <rect x="50" y="44" width="11" height="118" rx="5.5" fill="rgba(255,255,255,.55)" />
      </g>
      {finished && (
        <g><circle cx="126" cy="46" r="17" fill={accent} />
          <path d="M118 46 l6 6 l11 -12" fill="none" stroke="#fff" strokeWidth="4.5"
            strokeLinecap="round" strokeLinejoin="round" /></g>
      )}
    </svg>
  );
}

export default function RiseApp() {
  const [batches, setBatches] = useState(null);
  const [selected, setSelected] = useState(null);
  const [sheet, setSheet] = useState(null); // 'new' | 'help'
  const [sheetKind, setSheetKind] = useState(null); // preselected kind in New jar sheet
  const [renaming, setRenaming] = useState(false);
  const [newName, setNewName] = useState('');
  const [note, setNote] = useState('');
  const [armDelete, setArmDelete] = useState(false);

  async function load(keep) {
    const r = await fetch('/api/rise/batches');
    const data = await r.json();
    setBatches(data.batches || []);
    if (!keep && data.batches?.length) {
      const first = data.batches.find((b) => !b.finished) || data.batches[0];
      setSelected(first.id);
    }
  }
  useEffect(() => { load(); }, []);

  async function start(key) {
    const r = await fetch('/api/rise/batches', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preset: key }),
    });
    const data = await r.json();
    setSheet(null); setArmDelete(false);
    await load(true); setSelected(data.batch.id);
  }
  async function patch(body) {
    await fetch('/api/rise/batches', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    load(true);
  }
  async function remove(id) {
    await fetch(`/api/rise/batches?id=${id}`, { method: 'DELETE' });
    setArmDelete(false); setSelected(null); load();
  }

  const all = batches || [];
  const active = all.filter((b) => !b.finished);
  const finished = all.filter((b) => b.finished);
  const batch = all.find((b) => b.id === selected) || active[0] || all[0];
  const preset = batch ? PRESETS[batch.preset] : null;
  const step = preset ? preset.steps[Math.min(batch.step, preset.steps.length - 1)] : null;
  const needing = active.filter((b) => !b.due_at || new Date(b.due_at) <= new Date()).length;
  const today = new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });

  function dueInfo(b) {
    if (b.finished) return { text: 'Finished', urgent: false };
    if (!b.due_at) return { text: 'Needs you', urgent: true };
    const ms = new Date(b.due_at) - Date.now();
    if (ms <= 0) return { text: 'Needs you', urgent: true };
    // Round total minutes first so 59.6m carries into the hour
    // (7h 59.6m -> "in 8h", never "in 7h 60m").
    const totalMin = Math.round(ms / 60e3);
    const h = Math.floor(totalMin / 60), m = totalMin % 60;
    return { text: h >= 24 ? `in ${Math.floor(h / 24)}d ${h % 24}h` : h ? (m ? `in ${h}h ${m}m` : `in ${h}h`) : `in ${m}m`, urgent: false };
  }
  function dayN(b) {
    const start = new Date((b.created_at || '').replace(' ', 'T') + 'Z');
    return Math.max(1, Math.floor((Date.now() - start) / 86400e3) + 1);
  }
  const kindVar = (key) => ({ '--r-kind': KINDS[key].accent });

  // Kind cards NEVER create a jar directly (QA: one-click creation on a
  // kitchen touchscreen). They open the New jar sheet preselected; the
  // explicit "Start jar" button there is the commit.
  const kindCards = (selectedKey) => (
    <div className="r-kinds">
      {Object.entries(PRESETS).map(([key, p]) => (
        <button key={key} style={kindVar(key)}
          className={`r-kind ${key === selectedKey ? 'selected' : ''}`}
          aria-pressed={key === selectedKey}
          onClick={() => { setSheetKind(key); setSheet('new'); }}>
          <span className="r-kind-ic"><Icon name={KINDS[key].icon} size={26} /></span>
          <div className="r-kind-name">{p.name}</div>
          <p className="r-kind-tag">{KINDS[key].tagline}</p>
          <span className="r-kind-foot">
            <span className="r-pill">{KINDS[key].duration}</span>
            <span className="r-kind-start">Start →</span>
          </span>
        </button>
      ))}
    </div>
  );

  return (
    <div className="rise-scope">
      <div className="rise-inner">
        <div className="r-head">
          <div>
            <div className="r-date">{today}</div>
            <h1 className="r-title">What&apos;s alive today?</h1>
            {batches !== null && (
              needing > 0
                ? <span className="r-chip urgent"><Icon name="alarm" size={16} /> {needing} {needing === 1 ? 'jar needs' : 'jars need'} you</span>
                : <span className="r-chip calm"><Icon name="check" size={16} /> All calm on the counter</span>
            )}
          </div>
          <button className="r-newjar" onClick={() => { setSheetKind(null); setSheet('new'); }}>
            <Icon name="plus" size={20} /> New jar
          </button>
        </div>

        {batches !== null && all.length === 0 && (
          <>
            <img className="r-hero" src={RISE_HERO} alt="Jars of sprouts and ferments on a kitchen counter" />
            <h2 className="r-empty-h">No jars on the counter yet</h2>
            <p className="r-empty-sub">Pick one to start — radish is the fastest win.</p>
            {kindCards(null)}
            <div className="r-how">
              {[
                ['package', 'Start a jar', 'Seeds, cabbage or starter in a clean jar'],
                ['sprout', 'Follow the path', 'Each step shows what happens next'],
                ['check', 'Tap when done', 'One tap logs it and sets the next timer'],
              ].map(([ic, t, s], i) => (
                <div key={t} className="r-how-tile">
                  <div className="r-how-num">{i + 1}</div>
                  <div className="r-how-ic"><Icon name={ic} size={24} /></div>
                  <b>{t}</b><span>{s}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {active.length > 0 && (
          <div className="r-jars">
            {active.map((b) => {
              const p = PRESETS[b.preset]; const due = dueInfo(b);
              return (
                <button key={b.id} style={kindVar(b.preset)}
                  className={`r-jar ${batch && b.id === batch.id ? 'selected' : ''}`}
                  onClick={() => { setSelected(b.id); setArmDelete(false); setRenaming(false); }}>
                  <span className="r-jar-top">
                    <span className="r-jar-ic"><Icon name={KINDS[b.preset].icon} size={22} /></span>
                    <span className={`r-due ${due.urgent ? 'urgent' : ''}`}>{due.text}</span>
                  </span>
                  <div className="r-jar-name">{b.name}</div>
                  <div className="r-jar-meta">Day {dayN(b)} · {p.steps[b.step].label}{b.cycle > 1 ? ` · cycle ${b.cycle}` : ''}</div>
                  <span className="r-segments">
                    {p.steps.map((s, i) => (
                      <span key={i} className={`r-seg ${i < b.step ? 'done' : i === b.step ? 'current' : ''}`} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {batch && preset && step && (
          <div style={kindVar(batch.preset)}>
            <section className="r-card">
              <div className="r-now-head">
                {renaming ? (
                  <span className="r-rename">
                    <input value={newName} onChange={(e) => setNewName(e.target.value)}
                      placeholder={batch.name} autoFocus maxLength={80} aria-label="Jar name" />
                    <button className="r-btn-sand" onClick={() => { patch({ id: batch.id, name: newName }); setRenaming(false); }}>Save</button>
                    <button className="r-icon-btn" onClick={() => setRenaming(false)} aria-label="Cancel rename"><Icon name="x" /></button>
                  </span>
                ) : (
                  <>
                    <h2 className="r-now-name">{batch.name}</h2>
                    <button className="r-icon-btn" aria-label="Rename jar"
                      onClick={() => { setNewName(batch.name); setRenaming(true); }}><Icon name="pencil" /></button>
                    <button className={`r-icon-btn ${armDelete ? 'armed' : ''}`}
                      aria-label={armDelete ? 'Tap again to delete jar' : 'Delete jar'}
                      onClick={() => (armDelete ? remove(batch.id) : setArmDelete(true))}>
                      {armDelete ? 'Delete?' : <Icon name="trash" />}
                    </button>
                  </>
                )}
              </div>

              <div className="r-path">
                {preset.steps.map((s, i) => {
                  const state = batch.finished || i < batch.step ? 'done' : i === batch.step ? 'current' : '';
                  return (
                    <div key={i} className={`r-node-wrap ${state}`}>
                      <div className={`r-node ${state}`}>
                        <Icon name={state === 'done' ? 'check' : stepIcon(batch.preset, s.label)}
                          size={state === 'current' ? 26 : 22} />
                      </div>
                      <span className="r-node-label">{s.label}</span>
                      {state === 'current' && s.repeat && (
                        <span className="r-repeat-badge">{batch.repeats_done + 1} of {s.repeat}</span>
                      )}
                    </div>
                  );
                })}
              </div>

              <hr className="r-divider" />
              <div className="r-now-grid">
                <div className="r-jar-panel">
                  <JarSvg presetKey={batch.preset} stepIdx={batch.step} finished={!!batch.finished}
                    progress={batch.finished ? 1 : batch.step / Math.max(1, preset.steps.length - 1)} />
                </div>
                <div>
                  <div className="r-eyebrow">
                    {batch.finished ? 'Finished' : `Now · step ${batch.step + 1} of ${preset.steps.length}`}
                    {batch.cycle > 1 ? ` · cycle ${batch.cycle}` : ''}
                  </div>
                  <h3 className="r-step-title">{batch.finished ? 'All done' : step.title}</h3>
                  <p className="r-step-detail">
                    {batch.finished
                      ? 'Harvested and logged. Start the next jar whenever you like.'
                      : step.text}
                    {step.repeat && !batch.finished ? ` Rinse ${batch.repeats_done + 1} of ${step.repeat}.` : ''}
                  </p>
                  {!batch.finished && (
                    <span className={`r-due-pill ${dueInfo(batch).urgent ? 'urgent' : ''}`}>
                      <Icon name="alarm" size={16} />
                      {batch.due_at
                        ? `${dueInfo(batch).urgent ? 'Due' : 'Next'} ${dueInfo(batch).text} · ${new Date(batch.due_at).toLocaleString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}`
                        : 'Ready when you are'}
                    </span>
                  )}
                  <div className="r-actions">
                    {!batch.finished && (
                      <button className="r-btn-primary" onClick={() => patch({ id: batch.id })}>
                        <Icon name="check" size={22} /> {step.action.replace(' ✓', '')}
                      </button>
                    )}
                    <button className="r-btn-ghost" onClick={() => setSheet('help')}>
                      <Icon name="info" size={20} /> Is this normal?
                    </button>
                    <button className="r-btn-sand" onClick={() => patch({ id: batch.id, undo: true })}>
                      <Icon name="undo" size={20} /> Undo
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <section className="r-card r-diary">
              <div>
                <h3>Jar diary</h3>
                {batch.events.filter((e) => !e.text.startsWith('Note: ')).map((e) => (
                  <div key={e.id} className="r-event">
                    <time>{new Date(e.created_at.replace(' ', 'T') + 'Z').toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}</time>
                    <span>{e.text}</span>
                  </div>
                ))}
              </div>
              <div>
                <h3>Notes</h3>
                {batch.events.filter((e) => e.text.startsWith('Note: ')).map((e) => (
                  <div key={e.id} className="r-event">
                    <time>{new Date(e.created_at.replace(' ', 'T') + 'Z').toLocaleString([], { month: 'short', day: 'numeric' })}</time>
                    <span>{e.text.slice(6)}</span>
                  </div>
                ))}
                {batch.events.every((e) => !e.text.startsWith('Note: ')) && (
                  <p className="r-dim">No notes yet. Smell, taste, what you changed — future you will thank you.</p>
                )}
                <form className="r-note-form" onSubmit={(e) => {
                  e.preventDefault();
                  if (note.trim()) { patch({ id: batch.id, note: note.trim() }); setNote(''); }
                }}>
                  <input className="r-note-input" value={note} onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a note…" maxLength={200} aria-label="Add a note" />
                  <button className="r-btn-sand" type="submit">Add</button>
                </form>
              </div>
            </section>
          </div>
        )}

        {finished.length > 0 && (
          <div className="r-shelf">
            <h3>Finished shelf</h3>
            <div className="r-jars" style={{ margin: 0 }}>
              {finished.map((b) => (
                <button key={b.id} style={kindVar(b.preset)}
                  className={`r-jar ${batch && b.id === batch.id ? 'selected' : ''}`}
                  onClick={() => { setSelected(b.id); setArmDelete(false); }}>
                  <span className="r-jar-top">
                    <span className="r-jar-ic"><Icon name={KINDS[b.preset].icon} size={22} /></span>
                    <span className="r-due">Finished</span>
                  </span>
                  <div className="r-jar-name">{b.name}</div>
                  <div className="r-jar-meta">Day {dayN(b)} · {PRESETS[b.preset].name}</div>
                  <span className="r-segments">
                    {PRESETS[b.preset].steps.map((s, i) => <span key={i} className="r-seg done" />)}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {sheet === 'new' && (
        <div className="r-overlay" onClick={() => setSheet(null)}>
          <div className="r-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="r-sheet-head">
              <h2>Start a new jar</h2>
              <button className="r-icon-btn" onClick={() => setSheet(null)} aria-label="Close"><Icon name="x" /></button>
            </div>
            <p className="r-sheet-sub">Pick a jar, then tap Start. Nothing is created until you do.</p>
            {kindCards(sheetKind)}
            <button className="r-btn-primary r-sheet-start" disabled={!sheetKind}
              style={sheetKind ? kindVar(sheetKind) : undefined}
              onClick={() => sheetKind && start(sheetKind)}>
              <Icon name="check" size={22} />
              {sheetKind ? `Start ${PRESETS[sheetKind].name} jar` : 'Pick a jar above'}
            </button>
          </div>
        </div>
      )}

      {sheet === 'help' && preset && (
        <div className="r-overlay" onClick={() => setSheet(null)}>
          <div className="r-sheet" style={kindVar(batch.preset)} onClick={(e) => e.stopPropagation()}>
            <div className="r-sheet-head">
              <h2>Is this normal? — {preset.name}</h2>
              <button className="r-icon-btn" onClick={() => setSheet(null)} aria-label="Close"><Icon name="x" /></button>
            </div>
            {preset.good.map((x) => (
              <div key={x} className="r-normal-row good">
                <span className="r-normal-ic"><Icon name="check" size={20} /></span><span>{x}</span>
              </div>
            ))}
            {preset.bad.map((x) => (
              <div key={x} className="r-normal-row bad">
                <span className="r-normal-ic"><Icon name="x" size={20} /></span><span>{x}</span>
              </div>
            ))}
            <p className="r-doubt">When in doubt, throw it out.</p>
          </div>
        </div>
      )}
    </div>
  );
}
