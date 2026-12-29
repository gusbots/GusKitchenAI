'use client';
import { useState } from 'react';
import { DIETARY_LABELS } from '../lib/seed-data.js';
import { CATEGORIES } from '../lib/categories.js';

function ingredientsToText(ingredients) {
  return (ingredients || []).map((i) => `${i.amount} ${i.unit} ${i.name}${i.note ? `, ${i.note}` : ''}`).join('\n');
}
function textToIngredients(text) {
  return text.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => {
    const m = line.match(/^([\d./]+)\s+(\S+)\s+(.+)$/);
    if (!m) return { amount: 1, unit: 'piece', name: line };
    const [namePart, ...noteParts] = m[3].split(',');
    return {
      amount: m[1].includes('/') ? m[1].split('/').reduce((a, b) => a / b) : parseFloat(m[1]),
      unit: m[2], name: namePart.trim(),
      ...(noteParts.length ? { note: noteParts.join(',').trim() } : {}),
    };
  });
}
function stepsToText(steps) { return (steps || []).map((s) => s.text).join('\n'); }
function textToSteps(text, ingredients) {
  return text.split('\n').map((line) => line.trim()).filter(Boolean).map((line) => ({
    text: line,
    ingredients: ingredients.filter((i) => line.toLowerCase().includes(i.name.toLowerCase())).map((i) => i.name),
  }));
}

// mode: 'recipe' (new main), 'branch' (parent provided), or 'edit' (node provided)
export default function RecipeForm({ mode, parent, node }) {
  const base = node || parent;
  const [labels, setLabels] = useState(base?.labels || []);
  const [photoPreview, setPhotoPreview] = useState(node?.photo || null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function toggleLabel(label) {
    setLabels(labels.includes(label) ? labels.filter((l) => l !== label) : [...labels, label]);
  }

  async function onSubmit(e) {
    e.preventDefault();
    setSaving(true); setError('');
    const form = new FormData(e.target);
    const ingredients = textToIngredients(form.get('ingredients'));
    // Optional photo: upload first, then save its URL with the recipe.
    let photo = node?.photo || undefined;
    const photoFile = form.get('photo');
    if (photoFile && typeof photoFile !== 'string' && photoFile.size > 0) {
      const up = new FormData();
      up.append('photo', photoFile);
      const upRes = await fetch('/api/photos', { method: 'POST', body: up });
      const upData = await upRes.json().catch(() => ({}));
      if (!upRes.ok) { setError(upData.error || 'Photo upload failed.'); setSaving(false); return; }
      photo = upData.url;
    }
    const description = form.get('description');
    const category = form.get('category');
    const payload = {
      title: form.get('title') || undefined,
      name: form.get('name') || undefined,
      // Only the main recipe has a description field; omit it otherwise so
      // saving a branch never overwrites the main description.
      description: description === null ? undefined : description,
      // Category is recipe-level; omit when the form has no field (branches)
      // so saving a branch never wipes it.
      category: category === null ? undefined : category,
      reason: form.get('reason') || '',
      note: form.get('note') || '',
      verdict: form.get('verdict') || null,
      rating: form.get('rating') ? Number(form.get('rating')) : null,
      labels, ingredients, photo,
      steps: textToSteps(form.get('steps'), ingredients),
    };
    const url = mode === 'edit' ? `/api/nodes/${node.id}`
      : mode === 'branch' ? `/api/nodes/${parent.id}/branches` : '/api/recipes';
    const res = await fetch(url, {
      method: mode === 'edit' ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { setError(data.error || 'Something went wrong saving.'); setSaving(false); return; }
    window.location.href = `/recipe/${data.node.id}`;
  }

  return (
    <form onSubmit={onSubmit}>
      {error && <p role="alert" style={{ color: '#b3261e' }}>{error}</p>}
      {mode === 'recipe' ? (
        <>
          <div className="field"><label htmlFor="title">Recipe title</label>
            <input id="title" name="title" type="text" required placeholder="Waffles" /></div>
          <div className="field"><label htmlFor="description">Short description</label>
            <input id="description" name="description" type="text" placeholder="Crisp outside, fluffy inside." /></div>
          <div className="field"><label htmlFor="category">Category</label>
            <input id="category" name="category" type="text" list="category-options"
              placeholder="Entrées, Desserts, Bread…" />
            <datalist id="category-options">
              {CATEGORIES.map((c) => <option key={c} value={c} />)}
            </datalist></div>
        </>
      ) : (
        <>
          <div className="field"><label htmlFor="name">{mode === 'edit' ? 'Name' : 'Branch name'}</label>
            <input id="name" name="name" type="text" required placeholder="Almond milk waffles" defaultValue={node?.name || ''} /></div>
          {mode === 'edit' && node?.is_main && (
            <>
              <div className="field"><label htmlFor="description">Description (main recipe)</label>
                <textarea id="description" name="description" rows={3}
                  placeholder="Shown under the title on the recipe page."
                  defaultValue={node?.description || ''} /></div>
              <div className="field"><label htmlFor="category">Category</label>
                <input id="category" name="category" type="text" list="category-options"
                  placeholder="Entrées, Desserts, Bread…" defaultValue={node?.category || ''} />
                <datalist id="category-options">
                  {CATEGORIES.map((c) => <option key={c} value={c} />)}
                </datalist></div>
            </>
          )}
          <div className="field"><label htmlFor="reason">Why did you change it?</label>
            <input id="reason" name="reason" type="text" placeholder="Ran out of regular milk" defaultValue={node?.reason || ''} /></div>
          <div className="field"><label htmlFor="note">Result notes</label>
            <input id="note" name="note" type="text" placeholder="Kids loved it, crispier edges." defaultValue={node?.note || ''} /></div>
          <div className="field"><label htmlFor="verdict">Verdict vs parent</label>
            <select id="verdict" name="verdict" defaultValue={node?.verdict || 'better'}>
              <option value="better">Better</option>
              <option value="same">About the same</option>
              <option value="worse">Worse</option>
            </select></div>
          <div className="field"><label htmlFor="rating">Rating (1-5)</label>
            <input id="rating" name="rating" type="number" min="1" max="5" step="0.5" defaultValue={node?.rating ?? 5} /></div>
        </>
      )}

      <div className="field">
        <label>Dietary labels{mode === 'branch' ? ' (inherited from parent — adjust if your swap changed them)' : ''}</label>
        <div className="label-chips">
          {DIETARY_LABELS.map((label) => (
            <button key={label} type="button" aria-pressed={labels.includes(label)}
              className={labels.includes(label) ? 'chip active' : 'chip'} onClick={() => toggleLabel(label)}>
              {labels.includes(label) ? '✓ ' : ''}{label}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <label htmlFor="ingredients">Ingredients (one per line: amount unit name)</label>
        <textarea id="ingredients" name="ingredients" rows={9} required
          defaultValue={base ? ingredientsToText(base.ingredients) : '2 cup all-purpose flour\n1.75 cup milk\n2 piece egg\n0.5 cup butter, melted'} />
      </div>
      <div className="field">
        <label htmlFor="steps">Process (one step per line — durations like “Bake 25 minutes” become timers in Cook mode)</label>
        <textarea id="steps" name="steps" rows={7} required
          defaultValue={base ? stepsToText(base.steps) : 'Whisk the dry ingredients.\nWhisk the wet ingredients.\nCombine, rest 5 minutes, cook until golden.'} />
      </div>
      <div className="field">
        <label htmlFor="photo">Photo (pick from this device)</label>
        {photoPreview && <img src={photoPreview} alt="Recipe" className="photo-preview" />}
        <input id="photo" name="photo" type="file" accept="image/*"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) setPhotoPreview(URL.createObjectURL(f)); }} />
      </div>
      <p className="muted">
        Own words, own photo, credit what inspired you. Ingredient lists and simple
        directions generally aren&apos;t copyrightable in the US — stories and photos are,
        so don&apos;t copy a blogger&apos;s text or picture; write the steps your way.
      </p>
      <button type="submit" disabled={saving}>{saving ? 'Saving…' : mode === 'edit' ? 'Save changes' : mode === 'branch' ? 'Save branch' : 'Save recipe'}</button>
    </form>
  );
}
