// Shopping list section: its OWN SQLite file (data/shopping.db),
// separate from recipes/rise/drinks/bread like every other section.
// One list only. Items combine across recipes via item_sources; a
// manually edited amount (manual_amount) wins over the computed
// recipe total until reset.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { sectionDbPath } from './data-dir.js';
import { AISLES, categorize, normalizeIngredient, itemKey, combineAmounts } from './shopping.js';

let db = null;

export function getShoppingDb() {
  if (db) return db;
  const dbPath = sectionDbPath('shopping');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS shopping_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      key TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      checked INTEGER NOT NULL DEFAULT 0,
      manual_amount TEXT,
      count_unit TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS shopping_sources (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      item_id INTEGER NOT NULL REFERENCES shopping_items(id) ON DELETE CASCADE,
      recipe_id INTEGER,
      recipe_name TEXT,
      ingredient_name TEXT,
      amount REAL,
      unit TEXT,
      UNIQUE(item_id, recipe_id, ingredient_name)
    );
    CREATE TABLE IF NOT EXISTS shopping_category_order (
      category TEXT PRIMARY KEY,
      pos INTEGER NOT NULL
    );
  `);
  const insert = db.prepare('INSERT OR IGNORE INTO shopping_category_order (category, pos) VALUES (?, ?)');
  AISLES.forEach((a, i) => insert.run(a, i));
  return db;
}

function shapeItem(row, sources) {
  const computed = combineAmounts(sources, row.count_unit);
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    checked: !!row.checked,
    amount: row.manual_amount || computed,
    computedAmount: computed,
    edited: !!row.manual_amount,
    sources: sources.map((s) => ({
      id: s.id, recipeId: s.recipe_id, recipeName: s.recipe_name,
      ingredientName: s.ingredient_name, amount: s.amount, unit: s.unit,
    })),
  };
}

export function listShopping() {
  const d = getShoppingDb();
  const items = d.prepare('SELECT * FROM shopping_items ORDER BY checked, id').all();
  const sources = d.prepare('SELECT * FROM shopping_sources ORDER BY id').all();
  const byItem = new Map();
  for (const s of sources) {
    if (!byItem.has(s.item_id)) byItem.set(s.item_id, []);
    byItem.get(s.item_id).push(s);
  }
  const order = d.prepare('SELECT category FROM shopping_category_order ORDER BY pos').all()
    .map((r) => r.category);
  // Any aisle missing from the order table (future additions) goes last.
  for (const a of AISLES) if (!order.includes(a)) order.push(a);
  return { items: items.map((r) => shapeItem(r, byItem.get(r.id) || [])), categoryOrder: order, aisles: AISLES };
}

function upsertItem(name, category, countUnit) {
  const d = getShoppingDb();
  const key = itemKey(name);
  let row = d.prepare('SELECT * FROM shopping_items WHERE key = ?').get(key);
  if (!row) {
    const id = d.prepare(
      'INSERT INTO shopping_items (name, key, category, count_unit) VALUES (?, ?, ?, ?)'
    ).run(name, key, category || categorize(name), countUnit || null).lastInsertRowid;
    row = d.prepare('SELECT * FROM shopping_items WHERE id = ?').get(id);
  } else if (countUnit && !row.count_unit) {
    d.prepare('UPDATE shopping_items SET count_unit = ? WHERE id = ?').run(countUnit, row.id);
  }
  return row;
}

// Add one ingredient from a recipe. Re-adding the same recipe+ingredient
// replaces its source amount (no double count) and clears a manual edit
// so the new combined total shows.
export function addFromRecipe({ recipeId, recipeName, ingredient }) {
  const d = getShoppingDb();
  const { name, countUnit } = normalizeIngredient(ingredient.name, ingredient.unit);
  const item = upsertItem(name, null, countUnit);
  d.prepare(`
    INSERT INTO shopping_sources (item_id, recipe_id, recipe_name, ingredient_name, amount, unit)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(item_id, recipe_id, ingredient_name)
    DO UPDATE SET amount = excluded.amount, unit = excluded.unit, recipe_name = excluded.recipe_name
  `).run(item.id, recipeId ?? null, recipeName || null, ingredient.name,
    ingredient.amount ?? null, ingredient.unit || 'piece');
  d.prepare('UPDATE shopping_items SET manual_amount = NULL, checked = 0 WHERE id = ?').run(item.id);
  return listShopping();
}

export function addAllFromRecipe({ recipeId, recipeName, ingredients }) {
  for (const ingredient of ingredients || []) {
    addFromRecipe({ recipeId, recipeName, ingredient });
  }
  return listShopping();
}

export function addManual({ name, amount }) {
  const clean = (name || '').trim();
  if (!clean) return listShopping();
  const { name: norm, countUnit } = normalizeIngredient(clean, null);
  const item = upsertItem(norm, null, countUnit);
  const d = getShoppingDb();
  if (amount && String(amount).trim()) {
    d.prepare('UPDATE shopping_items SET manual_amount = ?, checked = 0 WHERE id = ?')
      .run(String(amount).trim().replace(/\s*needed$/i, ''), item.id);
  } else {
    d.prepare('UPDATE shopping_items SET checked = 0 WHERE id = ?').run(item.id);
  }
  return listShopping();
}

export function toggleItem(id, checked) {
  getShoppingDb().prepare('UPDATE shopping_items SET checked = ? WHERE id = ?')
    .run(checked ? 1 : 0, id);
  return listShopping();
}

export function deleteItem(id) {
  const d = getShoppingDb();
  d.prepare('DELETE FROM shopping_sources WHERE item_id = ?').run(id);
  d.prepare('DELETE FROM shopping_items WHERE id = ?').run(id);
  return listShopping();
}

export function clearChecked() {
  const d = getShoppingDb();
  d.prepare('DELETE FROM shopping_sources WHERE item_id IN (SELECT id FROM shopping_items WHERE checked = 1)').run();
  d.prepare('DELETE FROM shopping_items WHERE checked = 1').run();
  return listShopping();
}

// Unlink one recipe source. A manually edited amount is kept as-is;
// otherwise the amount recomputes from the remaining sources. An item
// with no sources and no manual amount stays as a plain manual item.
export function unlinkSource(sourceId) {
  getShoppingDb().prepare('DELETE FROM shopping_sources WHERE id = ?').run(sourceId);
  return listShopping();
}

export function setAmount(id, amount) {
  const clean = String(amount || '').trim().replace(/\s*needed$/i, '');
  getShoppingDb().prepare('UPDATE shopping_items SET manual_amount = ? WHERE id = ?')
    .run(clean || null, id);
  return listShopping();
}

export function resetAmount(id) {
  getShoppingDb().prepare('UPDATE shopping_items SET manual_amount = NULL WHERE id = ?').run(id);
  return listShopping();
}

export function setCategory(id, category) {
  if (!AISLES.includes(category)) return listShopping();
  getShoppingDb().prepare('UPDATE shopping_items SET category = ? WHERE id = ?').run(category, id);
  return listShopping();
}

// Move a category one step up (-1) or down (+1) in the persisted order.
export function moveCategory(category, dir) {
  const d = getShoppingDb();
  const rows = d.prepare('SELECT category, pos FROM shopping_category_order ORDER BY pos').all();
  const idx = rows.findIndex((r) => r.category === category);
  const swap = idx + (dir < 0 ? -1 : 1);
  if (idx < 0 || swap < 0 || swap >= rows.length) return listShopping();
  const upd = d.prepare('UPDATE shopping_category_order SET pos = ? WHERE category = ?');
  upd.run(rows[swap].pos, rows[idx].category);
  upd.run(rows[idx].pos, rows[swap].category);
  return listShopping();
}

// Keys currently on the list, for the recipe page "on list" badge.
export function onListKeys() {
  return getShoppingDb().prepare('SELECT key FROM shopping_items').all().map((r) => r.key);
}
