'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';

// One shopping list, grouped in market (Walmart Supercenter) aisle
// order. Tap an item for detail: edit amount (amount only, never the
// word "needed" in the field), see/unlink recipes, change aisle.
export default function ShoppingApp() {
  const [data, setData] = useState(null);
  const [manual, setManual] = useState('');
  const [detailId, setDetailId] = useState(null);
  const [amountDraft, setAmountDraft] = useState('');
  const [qr, setQr] = useState(null);
  const [notice, setNotice] = useState('');
  // Items checked off but still sitting in place for ~2s (checkmark +
  // strikethrough) before moving to "In the cart". Tap again during
  // the delay to undo a mistaken check.
  const [pendingChecked, setPendingChecked] = useState(() => new Set());
  const pendingTimers = useRef(new Map());

  useEffect(() => () => {
    for (const id of pendingTimers.current.values()) clearTimeout(id);
  }, []);

  function toggleItem(item, checked) {
    if (!checked) {
      // Undo during the delay (or uncheck from In the cart).
      const timer = pendingTimers.current.get(item.id);
      if (timer) {
        clearTimeout(timer);
        pendingTimers.current.delete(item.id);
        setPendingChecked((prev) => {
          const next = new Set(prev); next.delete(item.id); return next;
        });
        return;
      }
      call('PATCH', { action: 'toggle', id: item.id, checked: false });
      return;
    }
    setPendingChecked((prev) => new Set(prev).add(item.id));
    const timer = setTimeout(() => {
      pendingTimers.current.delete(item.id);
      setPendingChecked((prev) => {
        const next = new Set(prev); next.delete(item.id); return next;
      });
      call('PATCH', { action: 'toggle', id: item.id, checked: true });
    }, 2000);
    pendingTimers.current.set(item.id, timer);
  }

  async function load() {
    const res = await fetch('/api/shopping');
    setData(await res.json());
  }
  useEffect(() => { load(); }, []);

  async function call(method, body, query = '') {
    const res = await fetch(`/api/shopping${query}`, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    setData(await res.json());
  }

  const items = data?.items || [];
  const order = data?.categoryOrder || [];
  const active = items.filter((i) => !i.checked);
  const checked = items.filter((i) => i.checked);
  const detail = items.find((i) => i.id === detailId) || null;

  const grouped = useMemo(() => order
    .map((cat) => [cat, active.filter((i) => i.category === cat)])
    .filter(([, list]) => list.length > 0), [order, active]);

  function listText() {
    const lines = ['Shopping list'];
    for (const [cat, list] of grouped) {
      lines.push('', cat);
      for (const i of list) lines.push(`- ${i.name}${i.amount ? ` (${i.amount} needed)` : ''}`);
    }
    return lines.join('\n');
  }

  async function showQr() {
    const url = `${window.location.origin}/shopping`;
    setQr(await QRCode.toDataURL(url, { width: 320, margin: 2 }));
  }

  async function share() {
    const text = listText();
    if (navigator.share) {
      try { await navigator.share({ title: 'Shopping list', text }); return; } catch { /* fall through */ }
    }
    await navigator.clipboard.writeText(text);
    setNotice('List copied as text');
  }

  async function copy() {
    await navigator.clipboard.writeText(listText());
    setNotice('List copied as text');
  }

  function openDetail(item) {
    setDetailId(item.id);
    setAmountDraft(item.amount || '');
  }

  if (!data) return <p className="muted">Loading shopping list…</p>;

  return (
    <div className="shopping">
      <div className="home-head">
        <h1>Shopping list</h1>
        <div className="shopping-send">
          <button type="button" className="secondary" onClick={showQr}>QR for phone</button>{' '}
          <button type="button" className="secondary" onClick={share}>Share</button>{' '}
          <button type="button" className="secondary" onClick={copy}>Copy as text</button>
        </div>
      </div>
      {notice && <p className="shopping-notice" role="status">{notice}</p>}

      <form className="search-form shopping-add" onSubmit={(e) => {
        e.preventDefault();
        if (!manual.trim()) return;
        call('POST', { action: 'manual', name: manual });
        setManual('');
      }}>
        <input type="text" value={manual} onChange={(e) => setManual(e.target.value)}
          placeholder="Add an item — toilet paper, eggs…" aria-label="Add an item" />
        <button type="submit">Add</button>
      </form>

      {active.length === 0 && checked.length === 0 && (
        <div className="card">
          <p><strong>Nothing on the list yet.</strong></p>
          <p className="muted">Open a recipe and tap an ingredient name to add it here,
            or add an item above. The list is organized by market aisle.</p>
        </div>
      )}

      {grouped.map(([cat, list]) => (
        <section key={cat} className="card shopping-aisle" aria-label={cat}>
          <div className="shopping-aisle-head">
            <h3>{cat}</h3>
            <span className="shopping-reorder">
              <button type="button" className="secondary" aria-label={`Move ${cat} earlier`}
                onClick={() => call('PATCH', { action: 'moveCategory', category: cat, dir: -1 })}>↑</button>
              <button type="button" className="secondary" aria-label={`Move ${cat} later`}
                onClick={() => call('PATCH', { action: 'moveCategory', category: cat, dir: 1 })}>↓</button>
            </span>
          </div>
          <ul className="shopping-items">
            {list.map((item) => {
              const pending = pendingChecked.has(item.id);
              return (
              <li key={item.id} className={pending ? 'shopping-pending-checked' : undefined}>
                <label className="shopping-check">
                  <input type="checkbox" checked={pending}
                    onChange={(e) => toggleItem(item, e.target.checked)} />
                </label>
                <button type="button" className="shopping-item-name" onClick={() => openDetail(item)}>
                  {pending ? <s>{item.name}</s> : item.name}
                  {item.amount && <span className="muted"> ({item.amount} needed)</span>}
                  {item.edited && <span className="badge">amount edited</span>}
                  {item.sources.length > 0 && <span className="badge">recipe</span>}
                </button>
              </li>
              );
            })}
          </ul>
        </section>
      ))}

      {checked.length > 0 && (
        <section className="card shopping-aisle shopping-done" aria-label="In the cart">
          <div className="shopping-aisle-head">
            <h3>In the cart ({checked.length})</h3>
            <button type="button" className="secondary"
              onClick={() => call('PATCH', { action: 'clearChecked' })}>Clear checked</button>
          </div>
          <ul className="shopping-items">
            {checked.map((item) => (
              <li key={item.id}>
                <label className="shopping-check">
                  <input type="checkbox" checked
                    onChange={(e) => toggleItem(item, e.target.checked)} />
                </label>
                <button type="button" className="shopping-item-name" onClick={() => openDetail(item)}>
                  <s>{item.name}</s>
                  {item.amount && <span className="muted"> ({item.amount} needed)</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {detail && (
        <div className="shopping-overlay" role="dialog" aria-modal="true" aria-label={detail.name}
          onClick={() => setDetailId(null)}>
          <div className="shopping-sheet card" onClick={(e) => e.stopPropagation()}>
            <div className="shopping-aisle-head">
              <h3>{detail.name}</h3>
              <button type="button" className="secondary" aria-label="Close"
                onClick={() => setDetailId(null)}>✕</button>
            </div>
            <label className="shopping-field">
              Amount
              <span className="shopping-amount-row">
                <input type="text" value={amountDraft} placeholder="900g"
                  onChange={(e) => setAmountDraft(e.target.value)} />
                <button type="button"
                  onClick={() => call('PATCH', { action: 'setAmount', id: detail.id, amount: amountDraft })}>
                  Save amount
                </button>
              </span>
            </label>
            {detail.edited && (
              <p className="muted">Edited by hand. Recipe total: {detail.computedAmount || '—'}.{' '}
                <button type="button" className="link-button"
                  onClick={() => call('PATCH', { action: 'resetAmount', id: detail.id })}>
                  Reset to recipe total
                </button>
              </p>
            )}
            <label className="shopping-field">
              Aisle
              <select value={detail.category}
                onChange={(e) => call('PATCH', { action: 'setCategory', id: detail.id, category: e.target.value })}>
                {(data.aisles || []).map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </label>
            {detail.sources.length > 0 ? (
              <div>
                <strong>Linked recipes</strong>
                <ul className="shopping-sources">
                  {detail.sources.map((s) => (
                    <li key={s.id}>
                      {s.recipeId
                        ? <a href={`/recipe/${s.recipeId}`}>{s.recipeName || 'Recipe'}</a>
                        : (s.recipeName || 'Recipe')}
                      <span className="muted"> — {s.ingredientName}</span>{' '}
                      <button type="button" className="link-button"
                        onClick={() => call('PATCH', { action: 'unlink', sourceId: s.id })}>
                        Unlink
                      </button>
                    </li>
                  ))}
                </ul>
                {detail.edited && <p className="muted">Unlinking keeps your edited amount.</p>}
              </div>
            ) : (
              <p className="muted">Not linked to a recipe.</p>
            )}
            <p>
              <button type="button" className="secondary"
                onClick={() => { call('DELETE', null, `?id=${detail.id}`); setDetailId(null); }}>
                Delete item
              </button>
            </p>
          </div>
        </div>
      )}

      {qr && (
        <div className="shopping-overlay" role="dialog" aria-modal="true" aria-label="QR code for phone"
          onClick={() => setQr(null)}>
          <div className="shopping-sheet card shopping-qr" onClick={(e) => e.stopPropagation()}>
            <div className="shopping-aisle-head">
              <h3>Open on your phone</h3>
              <button type="button" className="secondary" aria-label="Close"
                onClick={() => setQr(null)}>✕</button>
            </div>
            <img src={qr} alt="QR code linking to the shopping list" width="280" height="280" />
            <p className="muted">Point your phone camera at the code — same list, check-offs sync.</p>
            <pre className="shopping-text-preview">{listText()}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
