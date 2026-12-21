'use client';
import { useEffect, useState } from 'react';
import { UNIT_LABELS, formatAmount } from '../lib/units.js';

// Cook mode: one step at a time, big text, Next/Back, progress,
// and the ingredients needed for that step.
export default function CookMode({ node }) {
  const [index, setIndex] = useState(0);
  const steps = node.steps;
  const step = steps[index];
  const done = index >= steps.length;

  useEffect(() => {
    // Keep the screen awake while cooking, when the browser allows it.
    let lock;
    if ('wakeLock' in navigator) navigator.wakeLock.request('screen').then((l) => { lock = l; }).catch(() => {});
    return () => { if (lock) lock.release().catch(() => {}); };
  }, []);

  const stepIngredients = done ? [] : (step.ingredients || [])
    .map((name) => node.ingredients.find((i) => i.name === name))
    .filter(Boolean);

  return (
    <div className="cook">
      <h2>{node.name}</h2>
      <div className="progress" aria-hidden="true">
        <div style={{ width: `${Math.min(100, ((index) / steps.length) * 100)}%` }} />
      </div>
      <p className="muted">{done ? 'Finished' : `Step ${index + 1} of ${steps.length}`}</p>

      {!done && stepIngredients.length > 0 && (
        <div className="cook-ingredients" aria-label="Ingredients for this step">
          {stepIngredients.map((ing, i) => (
            <span key={i} className="badge">
              {formatAmount(ing.amount, ing.unit)} {UNIT_LABELS[ing.unit] || ing.unit} {ing.name}
            </span>
          ))}
        </div>
      )}

      <div className="cook-step">
        {done ? 'Done. How did it turn out?' : step.text}
      </div>

      <div className="cook-nav">
        <button type="button" className="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>Back</button>
        {!done && <button type="button" onClick={() => setIndex(index + 1)}>{index === steps.length - 1 ? 'Finish' : 'Next'}</button>}
      </div>

      {done && (
        <p style={{ marginTop: 24 }}>
          Changed something while cooking?{' '}
          <a href={`/branch/${node.id}`}>Save it as a branch</a> and rate it better, same, or worse.
          <br /><a href={`/recipe/${node.id}`}>Back to the recipe</a>
        </p>
      )}
    </div>
  );
}
