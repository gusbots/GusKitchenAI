'use client';
import { useEffect, useState } from 'react';
import { unitLabel, unitsForIngredient, convert, formatAmount, densityFor } from '../lib/units.js';
import { normalizeIngredient, itemKey, formatSingle } from '../lib/shopping.js';

function CartBadge() {
  return (
    <span className="on-list-badge" title="On the shopping list" aria-label="On the shopping list">
      <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
        <path d="M3 4h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.2L21 8H6"
          fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="10" cy="21" r="1.6" fill="currentColor" />
        <circle cx="18" cy="21" r="1.6" fill="currentColor" />
      </svg>
      on list
    </span>
  );
}

// Tap the MEASUREMENT to change its unit. Tap the ingredient NAME to
// add it to the shopping list (popup). Ingredients already on the list
// carry an "on list" badge. No aisle/category shown here.
export default function IngredientList({ ingredients, recipeId, recipeName }) {
  const [chosen, setChosen] = useState({});
  const [open, setOpen] = useState(null);
  const [popup, setPopup] = useState(null);
  const [onList, setOnList] = useState(new Set());
  const [notice, setNotice] = useState('');

  async function refreshOnList() {
    try {
      const res = await fetch('/api/shopping');
      const data = await res.json();
      setOnList(new Set((data.items || []).map((i) => itemKey(i.name))));
    } catch { /* badge is a hint only */ }
  }
  useEffect(() => { refreshOnList(); }, []);

  function display(ing, idx) {
    const unit = chosen[idx] || ing.unit;
    const value = convert(ing.amount, ing.unit, unit, ing.name);
    return { unit, value, text: value == null ? '—' : formatAmount(value, unit) };
  }

  function keyFor(ing) {
    return itemKey(normalizeIngredient(ing.name, ing.unit).name);
  }

  async function addOne(ing) {
    await fetch('/api/shopping', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'add', recipeId, recipeName, ingredient: ing }),
    });
    setPopup(null);
    setNotice(`${normalizeIngredient(ing.name, ing.unit).name} added to shopping list`);
    refreshOnList();
  }

  async function addAll() {
    await fetch('/api/shopping', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'addAll', recipeId, recipeName, ingredients }),
    });
    setNotice('All ingredients added to shopping list');
    refreshOnList();
  }

  const popupIng = popup != null ? ingredients[popup] : null;
  const popupNorm = popupIng ? normalizeIngredient(popupIng.name, popupIng.unit) : null;

  return (
    <div>
      <ul className="ingredients">
        {ingredients.map((ing, idx) => {
          const d = display(ing, idx);
          const unitOptions = unitsForIngredient(ing);
          const convertible = unitOptions.some((u) => u !== ing.unit && convert(ing.amount, ing.unit, u, ing.name) != null);
          return (
            <li key={idx}>
              <button
                type="button"
                className="amount"
                title={convertible ? 'Tap to change unit' : undefined}
                onClick={() => convertible && setOpen(open === idx ? null : idx)}
              >
                {d.text}{' '}{unitLabel(d.unit, d.value)}
              </button>{' '}
              <button type="button" className="ingredient-name"
                title="Add to shopping list"
                onClick={() => setPopup(idx)}>
                {ing.sponsored ? <><strong>{ing.sponsored.brand}</strong> {ing.name}</> : ing.name}
              </button>
              {ing.sponsored && <> <span className="sponsored-label">sponsored</span></>}
              {onList.has(keyFor(ing)) && <> <CartBadge /></>}
              {ing.note ? <span className="muted">, {ing.note}</span> : null}
              {open === idx && (
                <span className="unit-picker" role="group" aria-label={`Unit for ${ing.name}`}>
                  {unitOptions.map((u) => {
                    const possible = convert(ing.amount, ing.unit, u, ing.name) != null;
                    return (
                      <button
                        key={u} type="button" disabled={!possible}
                        className={d.unit === u ? 'unit active' : 'unit'}
                        onClick={() => { setChosen({ ...chosen, [idx]: u }); setOpen(null); }}
                      >
                        {unitLabel(u, convert(ing.amount, ing.unit, u, ing.name))}
                      </button>
                    );
                  })}
                  {!densityFor(ing.name) && unitOptions.includes('cup') && <span className="muted"> weight needs a known density</span>}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <button type="button" className="link-button" onClick={() => {
        const next = {};
        ingredients.forEach((ing, idx) => { if (convert(ing.amount, ing.unit, 'g', ing.name) != null) next[idx] = 'g'; });
        setChosen(next);
      }}>Convert all to grams</button>{' '}
      <button type="button" className="link-button" onClick={() => setChosen({})}>Reset units</button>{' '}
      <button type="button" className="link-button" onClick={addAll}>Add all to shopping list</button>
      {notice && <p className="shopping-notice" role="status">{notice} — <a href="/shopping">view list</a></p>}

      {popupIng && (
        <div className="shopping-overlay" role="dialog" aria-modal="true"
          aria-label={`Add ${popupIng.name} to shopping list`}
          onClick={() => setPopup(null)}>
          <div className="shopping-sheet card" onClick={(e) => e.stopPropagation()}>
            <h3>Add to shopping list?</h3>
            <p>
              <strong>{popupNorm.name}</strong>
              {' '}({formatSingle(popupIng.amount, popupIng.unit, popupNorm.countUnit)} needed)
            </p>
            <p>
              <button type="button" onClick={() => addOne(popupIng)}>Add to list</button>{' '}
              <button type="button" className="secondary" onClick={() => setPopup(null)}>Cancel</button>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
