'use client';
import { useState } from 'react';
import { UNITS, UNIT_LABELS, convert, formatAmount, densityFor } from '../lib/units.js';

// Tap an amount to convert that ingredient: cup / ml / fl oz / tbsp / tsp / g / oz.
export default function IngredientList({ ingredients }) {
  const [chosen, setChosen] = useState({}); // index -> unit
  const [open, setOpen] = useState(null);

  function display(ing, idx) {
    const unit = chosen[idx] || ing.unit;
    const value = convert(ing.amount, ing.unit, unit, ing.name);
    return { unit, text: value == null ? '—' : formatAmount(value, unit) };
  }

  return (
    <div>
      <ul className="ingredients">
        {ingredients.map((ing, idx) => {
          const d = display(ing, idx);
          const convertible = ing.unit !== 'piece';
          return (
            <li key={idx}>
              <button
                type="button"
                className="amount"
                title={convertible ? 'Tap to change unit' : undefined}
                onClick={() => convertible && setOpen(open === idx ? null : idx)}
              >
                {d.text}{' '}{UNIT_LABELS[d.unit] || d.unit}
              </button>{' '}
              {ing.sponsored ? (
                <span>
                  <strong>{ing.sponsored.brand}</strong> {ing.name}{' '}
                  <span className="sponsored-label">sponsored</span>
                </span>
              ) : (
                <span>{ing.name}</span>
              )}
              {ing.note ? <span className="muted">, {ing.note}</span> : null}
              {open === idx && (
                <span className="unit-picker" role="group" aria-label={`Unit for ${ing.name}`}>
                  {UNITS.map((u) => {
                    const possible = convert(ing.amount, ing.unit, u, ing.name) != null;
                    return (
                      <button
                        key={u} type="button" disabled={!possible}
                        className={d.unit === u ? 'unit active' : 'unit'}
                        onClick={() => { setChosen({ ...chosen, [idx]: u }); setOpen(null); }}
                      >
                        {UNIT_LABELS[u]}
                      </button>
                    );
                  })}
                  {!densityFor(ing.name) && <span className="muted"> weight needs a known density</span>}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <button type="button" className="link-button" onClick={() => {
        const next = {};
        ingredients.forEach((ing, idx) => { if (ing.unit !== 'piece') next[idx] = 'g'; });
        setChosen(next);
      }}>Convert all to grams</button>{' '}
      <button type="button" className="link-button" onClick={() => setChosen({})}>Reset units</button>
    </div>
  );
}
