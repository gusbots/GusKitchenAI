'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { unitLabel, formatAmount } from '../lib/units.js';
import { parseTimers, formatCountdown } from '../lib/timers.js';
import { TIMED_CATEGORIES } from '../lib/categories.js';
import {
  getCookSession, upsertCookSession, removeCookSession, beepAndVibrate,
} from '../lib/cook-sessions.js';

// Words that don't identify an ingredient on their own.
const STOP = new Set(['fresh', 'all', 'purpose', 'the', 'and', 'with', 'for', 'ground', 'large', 'small']);

/** Does this ingredient seem to be used in this step? Matching is only a
 *  highlight hint: every ingredient stays visible either way, so a miss
 *  costs nothing. Uses the step's saved ingredient list plus name words
 *  found in the step text ("neutral oil" highlights on "hot oil"). */
function matchesStep(ing, step) {
  if (!step) return false;
  const saved = (step.ingredients || []).map((n) => n.toLowerCase());
  if (saved.includes(ing.name.toLowerCase())) return true;
  const text = ` ${step.text.toLowerCase()} `;
  const name = ing.name.toLowerCase();
  if (text.includes(name)) return true;
  const words = name.split(/[^a-zà-ÿ]+/).filter((w) => w.length >= 3 && !STOP.has(w));
  return words.some((w) => {
    const singular = w.endsWith('s') ? w.slice(0, -1) : w;
    return text.includes(w) || text.includes(singular) || text.includes(`${singular}s`);
  });
}

// Cook mode: ALL ingredients always visible (left on a wide/kitchen
// screen, top on a phone), the current step's ingredients highlighted,
// step text big on the right/bottom, one-tap timers for durations in
// the step, and an always-visible way back to the recipe.
export default function CookMode({ node, category = '' }) {
  const [index, setIndex] = useState(0);
  const steps = node.steps;
  const step = steps[index];
  const done = index >= steps.length;
  // Running timers survive step changes: { id, label, endsAt, remaining, paused }
  const [timers, setTimers] = useState([]);
  const [now, setNow] = useState(Date.now());
  const beeped = useRef(new Set());
  const [ready, setReady] = useState(false);

  // Start (or resume) this recipe's cooking session: restore the exact
  // step and any timers, which keep running from their wall-clock end
  // times while you are on other pages. The session icon appears in
  // the corner stack above the Tree button and stays until
  // "Close this recipe" — finishing does not remove it.
  useEffect(() => {
    const saved = getCookSession(node.id);
    if (saved) {
      if (typeof saved.step === 'number') {
        setIndex(Math.max(0, Math.min(saved.step, steps.length)));
      }
      const restored = (saved.timers || []).map((t) => ({ ...t }));
      for (const t of restored) if (t.alerted) beeped.current.add(t.id);
      setTimers(restored);
    }
    setReady(true);
    upsertCookSession({
      id: node.id, name: node.name, photo: node.photo || null,
      step: saved?.step ?? 0, timers: saved?.timers || [],
      timerAlert: false, startedAt: saved?.startedAt ?? Date.now(),
    });
    setNow(Date.now());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.id]);

  // Persist step + timers on every change.
  useEffect(() => {
    if (!ready) return;
    upsertCookSession({
      id: node.id, name: node.name, photo: node.photo || null,
      step: index,
      timers: timers.map((t) => ({ ...t, alerted: beeped.current.has(t.id) })),
      timerAlert: false,
    });
  }, [ready, node.id, node.name, node.photo, index, timers]);

  function closeRecipe() {
    removeCookSession(node.id);
    window.location.href = `/recipe/${node.id}`;
  }

  useEffect(() => {
    let lock;
    if ('wakeLock' in navigator) navigator.wakeLock.request('screen').then((l) => { lock = l; }).catch(() => {});
    return () => { if (lock) lock.release().catch(() => {}); };
  }, []);

  useEffect(() => {
    if (!timers.some((t) => !t.paused)) return undefined;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [timers]);

  useEffect(() => {
    for (const t of timers) {
      if (!t.paused && t.endsAt <= now && !beeped.current.has(t.id)) {
        beeped.current.add(t.id);
        beepAndVibrate();
      }
    }
  }, [timers, now]);

  const stepTimers = useMemo(() => (done ? [] : parseTimers(step.text)), [done, step]);

  function startTimer(t) {
    const id = `${Date.now()}-${t.seconds}`;
    setTimers((list) => [...list, {
      id, label: t.label, total: t.seconds,
      endsAt: Date.now() + t.seconds * 1000, remaining: t.seconds, paused: false,
    }]);
    setNow(Date.now());
  }
  function toggleTimer(id) {
    setTimers((list) => list.map((t) => {
      if (t.id !== id) return t;
      if (t.paused) return { ...t, paused: false, endsAt: Date.now() + t.remaining * 1000 };
      return { ...t, paused: true, remaining: Math.max(0, (t.endsAt - Date.now()) / 1000) };
    }));
    setNow(Date.now());
  }
  function removeTimer(id) {
    beeped.current.delete(id);
    setTimers((list) => list.filter((t) => t.id !== id));
  }

  return (
    <div className="cook">
      <div className="cook-head">
        <a className="button secondary cook-exit" href={`/recipe/${node.id}`}>← Back to recipe</a>
        <h2>{node.name}</h2>
        {category && <span className="badge category-badge">{category}</span>}
      </div>
      <div className="progress" aria-hidden="true">
        <div style={{ width: `${Math.min(100, (index / Math.max(1, steps.length)) * 100)}%` }} />
      </div>
      <p className="muted">{done ? 'Finished' : `Step ${index + 1} of ${steps.length}`}</p>
      {TIMED_CATEGORIES.includes(category) && !done && (
        <p className="muted cook-timed-hint">Timed recipe — steps with a duration get a one-tap timer.</p>
      )}

      <div className="cook-layout">
        <section className="cook-all-ingredients card" aria-label="All ingredients">
          <h3>Ingredients</h3>
          <ul className="ingredients cook-ingredient-list">
            {node.ingredients.map((ing, i) => {
              const active = !done && matchesStep(ing, step);
              return (
                <li key={i} className={active ? 'cook-ing-active' : 'cook-ing'}>
                  <span className="amount">{formatAmount(ing.amount, ing.unit)} {unitLabel(ing.unit, ing.amount)}</span>{' '}
                  {ing.name}{ing.note ? <span className="muted">, {ing.note}</span> : null}
                </li>
              );
            })}
          </ul>
          <p className="muted cook-highlight-note">Highlighted = probably used in this step. Everything stays listed, so check here anytime.</p>
        </section>

        <section className="cook-main" aria-label="Current step">
          <div className="cook-step">
            {done ? 'Done. How did it turn out?' : step.text}
          </div>

          {!done && stepTimers.length > 0 && (
            <div className="cook-timer-offers" aria-label="Timers for this step">
              {stepTimers.map((t) => (
                <button key={t.seconds} type="button" className="secondary" onClick={() => startTimer(t)}>
                  Start timer: {t.label}
                </button>
              ))}
            </div>
          )}

          {timers.length > 0 && (
            <div className="cook-timers" aria-label="Running timers">
              {timers.map((t) => {
                const remaining = t.paused ? t.remaining : Math.max(0, (t.endsAt - now) / 1000);
                const finished = remaining <= 0;
                return (
                  <div key={t.id} className={finished ? 'cook-timer finished' : 'cook-timer'} role={finished ? 'alert' : undefined}>
                    <span className="cook-timer-clock">{finished ? 'Done!' : formatCountdown(remaining)}</span>
                    <span className="muted">{t.label}</span>
                    {!finished && (
                      <button type="button" className="secondary" onClick={() => toggleTimer(t.id)}>
                        {t.paused ? 'Resume' : 'Pause'}
                      </button>
                    )}
                    <button type="button" className="secondary" onClick={() => removeTimer(t.id)}>
                      {finished ? 'Dismiss' : 'Cancel'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="cook-nav">
            <button type="button" className="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>Back</button>
            {!done && <button type="button" onClick={() => setIndex(index + 1)}>{index === steps.length - 1 ? 'Finish' : 'Next'}</button>}
            <a className="button secondary" href={`/recipe/${node.id}`}>Back to recipe</a>
            <button type="button" className="secondary" onClick={closeRecipe}>Close this recipe</button>
          </div>

          {done && (
            <div className="cook-finish">
              <p>Changed something while cooking? Save it while you remember:</p>
              <div className="cook-nav">
                <a className="button" href={`/branch/${node.id}`}>Start a branch</a>
                <button type="button" className="secondary" onClick={closeRecipe}>Close this recipe</button>
              </div>
              <p className="muted">Finishing keeps this recipe in the corner stack — only “Close this recipe” removes it.</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
