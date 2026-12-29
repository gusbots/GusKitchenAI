import { DatabaseSync } from 'node:sqlite';
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { SEED, PUDDING } from './seed-data.js';
import { CURRENT_TERMS_VERSION } from './terms.js';

const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'recipes.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });

let db;
export function getDb() {
  if (db) return db;
  db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      category TEXT DEFAULT '',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS nodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id INTEGER NOT NULL REFERENCES recipes(id),
      parent_id INTEGER REFERENCES nodes(id),
      is_main INTEGER DEFAULT 0,
      name TEXT NOT NULL,
      note TEXT DEFAULT '',
      reason TEXT DEFAULT '',
      verdict TEXT,
      rating REAL,
      labels TEXT DEFAULT '[]',
      ingredients TEXT DEFAULT '[]',
      steps TEXT DEFAULT '[]',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS terms_acceptances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      user_name TEXT DEFAULT '',
      user_email TEXT DEFAULT '',
      terms_version TEXT NOT NULL,
      age_confirmed INTEGER DEFAULT 0,
      accepted_at TEXT DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, terms_version)
    );
  `);
  // Migration: photo column added 2026-12-21 (edit + photo upload).
  const cols = db.prepare('PRAGMA table_info(nodes)').all().map((c) => c.name);
  if (!cols.includes('photo')) db.exec('ALTER TABLE nodes ADD COLUMN photo TEXT');
  // Migration: category column added 2026-12-29. Nullable-by-default so
  // existing recipes simply have no category until edited.
  const recipeCols = db.prepare('PRAGMA table_info(recipes)').all().map((c) => c.name);
  if (!recipeCols.includes('category')) {
    db.exec("ALTER TABLE recipes ADD COLUMN category TEXT DEFAULT ''");
  }
  seedIfEmpty(db);
  ensurePudding(db);
  return db;
}

export function seedIfEmpty(database) {
  const count = database.prepare('SELECT COUNT(*) AS c FROM recipes').get().c;
  if (count > 0) return false;
  const insertRecipe = database.prepare('INSERT INTO recipes (title, description, category) VALUES (?, ?, ?)');
  const recipeId = insertRecipe.run(SEED.recipe.title, SEED.recipe.description, SEED.recipe.category || '').lastInsertRowid;
  const insertNode = database.prepare(
    `INSERT INTO nodes (recipe_id, parent_id, is_main, name, note, reason, verdict, rating, labels, ingredients, steps)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const ids = {};
  for (const n of SEED.nodes) {
    const parentId = n.parentKey ? ids[n.parentKey] : null;
    const info = insertNode.run(
      recipeId, parentId, n.isMain, n.name, n.note, n.reason, n.verdict, n.rating,
      JSON.stringify(n.labels), JSON.stringify(n.ingredients), JSON.stringify(n.steps)
    );
    ids[n.key] = info.lastInsertRowid;
  }
  return true;
}

function parseNode(row) {
  if (!row) return null;
  return {
    ...row,
    labels: JSON.parse(row.labels || '[]'),
    ingredients: JSON.parse(row.ingredients || '[]'),
    steps: JSON.parse(row.steps || '[]'),
  };
}

export function listRecipes() {
  const d = getDb();
  return d.prepare('SELECT * FROM recipes ORDER BY id').all().map((r) => ({
    ...r,
    nodes: d.prepare('SELECT * FROM nodes WHERE recipe_id = ? ORDER BY id').all(r.id).map(parseNode),
  }));
}

export function getNode(id) {
  const d = getDb();
  const node = parseNode(d.prepare('SELECT * FROM nodes WHERE id = ?').get(id));
  if (!node) return null;
  node.recipe = d.prepare('SELECT * FROM recipes WHERE id = ?').get(node.recipe_id);
  node.parent = node.parent_id ? parseNode(d.prepare('SELECT * FROM nodes WHERE id = ?').get(node.parent_id)) : null;
  node.children = d.prepare('SELECT * FROM nodes WHERE parent_id = ? ORDER BY id').all(id).map(parseNode);
  return node;
}

export function allNodes() {
  const d = getDb();
  return d.prepare(
    `SELECT nodes.*, recipes.title AS recipe_title, recipes.category AS category FROM nodes
     JOIN recipes ON recipes.id = nodes.recipe_id ORDER BY nodes.id`
  ).all().map(parseNode);
}

export function createRecipe({ title, description = '', category = '', labels = [], ingredients = [], steps = [], photo = null }) {
  const d = getDb();
  const recipeId = d.prepare('INSERT INTO recipes (title, description, category) VALUES (?, ?, ?)').run(title, description, category).lastInsertRowid;
  const nodeId = d.prepare(
    `INSERT INTO nodes (recipe_id, parent_id, is_main, name, note, reason, verdict, rating, labels, ingredients, steps, photo)
     VALUES (?, NULL, 1, ?, '', 'Base recipe', NULL, NULL, ?, ?, ?, ?)`
  ).run(recipeId, `${title} (main)`, JSON.stringify(labels), JSON.stringify(ingredients), JSON.stringify(steps), photo).lastInsertRowid;
  return getNode(nodeId);
}

export function createBranch(parentId, { name, note = '', reason = '', verdict = null, rating = null, labels, ingredients, steps, photo = null }) {
  const d = getDb();
  const parent = getNode(parentId);
  if (!parent) return null;
  const nodeId = d.prepare(
    `INSERT INTO nodes (recipe_id, parent_id, is_main, name, note, reason, verdict, rating, labels, ingredients, steps, photo)
     VALUES (?, ?, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    parent.recipe_id, parentId, name, note, reason, verdict, rating,
    JSON.stringify(labels ?? parent.labels),
    JSON.stringify(ingredients ?? parent.ingredients),
    JSON.stringify(steps ?? parent.steps),
    photo
  ).lastInsertRowid;
  return getNode(nodeId);
}

/** Ingredient diff between a node and its parent. */
export function diffIngredients(node, parent) {
  if (!parent) return [];
  const changes = [];
  const parentByName = new Map(parent.ingredients.map((i) => [i.name, i]));
  const nodeNames = new Set(node.ingredients.map((i) => i.name));
  for (const ing of node.ingredients) {
    const before = parentByName.get(ing.name);
    if (!before) changes.push({ type: 'added', amount: ing.amount, unit: ing.unit, name: ing.name, text: `Added ${ing.amount} ${ing.unit} ${ing.name}` });
    else if (before.amount !== ing.amount || before.unit !== ing.unit || (before.note || '') !== (ing.note || '')) {
      changes.push({ type: 'changed', text: `Changed ${ing.name}: ${before.amount} ${before.unit}${before.note ? ` (${before.note})` : ''} → ${ing.amount} ${ing.unit}${ing.note ? ` (${ing.note})` : ''}` });
    }
  }
  const removed = parent.ingredients.filter((i) => !nodeNames.has(i.name));
  // Pair an added + removed ingredient with the same amount/unit as a swap,
  // e.g. "Changed milk → almond milk" instead of separate add/remove lines.
  for (const rem of removed) {
    const addIdx = changes.findIndex((c) => c.type === 'added' && c.amount === rem.amount && c.unit === rem.unit);
    if (addIdx >= 0) {
      const add = changes[addIdx];
      changes[addIdx] = { type: 'changed', text: `Changed ${rem.name} → ${add.name} (${add.amount} ${add.unit})` };
    } else {
      changes.push({ type: 'removed', text: `Removed ${rem.amount} ${rem.unit} ${rem.name}` });
    }
  }
  return changes.map(({ type, text }) => ({ type, text }));
}

/** Latest terms acceptance for a user, or null if they never accepted. */
export function getTermsAcceptance(userId) {
  const d = getDb();
  return d.prepare(
    'SELECT * FROM terms_acceptances WHERE user_id = ? ORDER BY accepted_at DESC, id DESC LIMIT 1'
  ).get(userId) || null;
}

/** True when the user must see the first-login welcome screen. */
export function needsTermsAcceptance(userId) {
  const acceptance = getTermsAcceptance(userId);
  return !acceptance || acceptance.terms_version !== CURRENT_TERMS_VERSION;
}

/**
 * Record a clickwrap acceptance: who, when, and which terms version.
 * Idempotent per (user, version) — re-accepting the same version keeps the
 * original timestamp.
 */
export function recordTermsAcceptance(user, { ageConfirmed = false } = {}) {
  const d = getDb();
  d.prepare(
    `INSERT INTO terms_acceptances (user_id, user_name, user_email, terms_version, age_confirmed)
     VALUES (?, ?, ?, ?, ?)
     ON CONFLICT(user_id, terms_version) DO NOTHING`
  ).run(user.id, user.name || '', user.email || '', CURRENT_TERMS_VERSION, ageConfirmed ? 1 : 0);
  return getTermsAcceptance(user.id);
}

/** Demo helper: forget a user's acceptances so the welcome screen shows again. */
export function resetTermsAcceptances(userId) {
  const d = getDb();
  return d.prepare('DELETE FROM terms_acceptances WHERE user_id = ?').run(userId).changes;
}

export function uploadsDir() {
  const dir = path.join(path.dirname(dbPath), 'uploads');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function updateNode(id, { name, description, category, note, reason, verdict, rating, labels, ingredients, steps, photo }) {
  const d = getDb();
  const current = getNode(id);
  if (!current) return null;
  d.prepare(
    `UPDATE nodes SET name = ?, note = ?, reason = ?, verdict = ?, rating = ?,
     labels = ?, ingredients = ?, steps = ?, photo = ? WHERE id = ?`
  ).run(
    name ?? current.name, note ?? current.note, reason ?? current.reason,
    verdict !== undefined ? verdict : current.verdict,
    rating !== undefined ? rating : current.rating,
    JSON.stringify(labels ?? current.labels),
    JSON.stringify(ingredients ?? current.ingredients),
    JSON.stringify(steps ?? current.steps),
    photo !== undefined ? photo : current.photo,
    id
  );
  // Description lives on the recipe, shared by its versions. Only touch it
  // when the caller actually sent one (the Edit form does; branches don't).
  if (description !== undefined) {
    d.prepare('UPDATE recipes SET description = ? WHERE id = ?')
      .run(description, current.recipe_id);
  }
  // Category is recipe-level too; only touch it when sent (main Edit form).
  if (category !== undefined) {
    d.prepare('UPDATE recipes SET category = ? WHERE id = ?')
      .run(category, current.recipe_id);
  }
  return getNode(id);
}


/** Adds the Pudding main recipe once, even to an existing database. */
export function ensurePudding(database) {
  const exists = database.prepare('SELECT id FROM recipes WHERE title = ?').get(PUDDING.recipe.title);
  if (exists) return false;
  const recipeId = database.prepare('INSERT INTO recipes (title, description, category) VALUES (?, ?, ?)')
    .run(PUDDING.recipe.title, PUDDING.recipe.description, PUDDING.recipe.category || 'Desserts').lastInsertRowid;
  database.prepare(
    `INSERT INTO nodes (recipe_id, parent_id, is_main, name, note, reason, verdict, rating, labels, ingredients, steps)
     VALUES (?, NULL, 1, ?, '', 'Base recipe', NULL, NULL, ?, ?, ?)`
  ).run(recipeId, 'Pudding (main)', JSON.stringify(PUDDING.labels),
        JSON.stringify(PUDDING.ingredients), JSON.stringify(PUDDING.steps));
  return true;
}

/** Normalize a stored photo reference to just its file name.
 *  Production rows have held several shapes over time:
 *  "/api/photos/123-abc.jpg", a full "https://recipe.gusbots.com/api/photos/…"
 *  URL, a bare file name, and values with a "?query" / "#hash" suffix or
 *  percent-encoding. All of those must count as referencing the same file,
 *  or a linked photo wrongly shows up in cleanup as unlinked. */
export function photoFileName(ref) {
  if (!ref) return null;
  let value = String(ref).trim();
  value = value.split(/[?#]/)[0];
  try { value = decodeURIComponent(value); } catch { /* keep raw */ }
  const name = path.basename(value);
  return /\.(jpe?g|png|webp|gif)$/i.test(name) ? name : null;
}

/** Every uploaded photo with its link status, grouped for cleanup:
 *  - linked:     a recipe version points at this exact file (never deletable here)
 *  - duplicates: unlinked, but byte-identical to a linked photo — this is
 *                why cleanup "showed photos that are already linked": the
 *                same picture was uploaded twice (e.g. once by the old
 *                add-form bug, once via Edit), one copy linked, one not.
 *  - orphans:    unlinked and not a copy of anything linked (a duplicate
 *                of another orphan is labeled with duplicateOf).
 *  Each entry: { file, url, size, modified, hash, linkedTo, duplicateOf }.
 *  linkedTo: [{ id, name, recipe_title }] for linked files, else [].
 *  duplicateOf: file name of the identical linked/orphan original, else null. */
export function listPhotoCleanup() {
  const d = getDb();
  const linkedTo = new Map(); // file name -> [{id, name, recipe_title}]
  const rows = d.prepare(
    `SELECT n.id, n.name, n.photo, r.title AS recipe_title
     FROM nodes n JOIN recipes r ON r.id = n.recipe_id
     WHERE n.photo IS NOT NULL AND n.photo != ''`
  ).all();
  for (const row of rows) {
    const name = photoFileName(row.photo);
    if (!name) continue;
    if (!linkedTo.has(name)) linkedTo.set(name, []);
    linkedTo.get(name).push({ id: row.id, name: row.name, recipe_title: row.recipe_title });
  }
  const dir = uploadsDir();
  const files = fs.readdirSync(dir)
    .filter((f) => /\.(jpe?g|png|webp|gif)$/i.test(f))
    .map((f) => {
      const full = path.join(dir, f);
      const st = fs.statSync(full);
      const hash = crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
      return {
        file: f, url: `/api/photos/${f}`, size: st.size,
        modified: st.mtime.toISOString(), hash,
        linkedTo: linkedTo.get(f) || [], duplicateOf: null,
      };
    })
    .sort((a, b) => b.modified.localeCompare(a.modified));
  // Identical content: prefer a linked file as the "original" a duplicate
  // points at; otherwise the oldest orphan copy is the original.
  const byHash = new Map();
  for (const f of files) {
    if (!byHash.has(f.hash)) byHash.set(f.hash, []);
    byHash.get(f.hash).push(f);
  }
  for (const group of byHash.values()) {
    if (group.length < 2) continue;
    const original = group.find((f) => f.linkedTo.length > 0)
      || [...group].sort((a, b) => a.modified.localeCompare(b.modified))[0];
    for (const f of group) {
      if (f !== original && f.linkedTo.length === 0) f.duplicateOf = original.file;
    }
  }
  const linked = files.filter((f) => f.linkedTo.length > 0);
  const unlinked = files.filter((f) => f.linkedTo.length === 0);
  const duplicates = unlinked.filter((f) => f.duplicateOf
    && linked.some((l) => l.file === f.duplicateOf));
  const orphans = unlinked.filter((f) => !duplicates.includes(f));
  return { linked, duplicates, orphans };
}

/** Unlinked uploads only (orphans + duplicate copies), newest first.
 *  Linked photos are never in this list, whatever URL shape stored them. */
export function listOrphanPhotos() {
  const { duplicates, orphans } = listPhotoCleanup();
  return [...duplicates, ...orphans]
    .sort((a, b) => b.modified.localeCompare(a.modified));
}

function safePhotoPath(file) {
  const safe = photoFileName(file);
  if (!safe) return null;
  return { safe, full: path.join(uploadsDir(), safe) };
}

/** Delete an uploaded photo only if it is still unreferenced.
 *  A duplicate copy of a linked photo may be deleted — the linked
 *  original file is a different file and stays untouched. */
export function deleteOrphanPhoto(file) {
  const target = safePhotoPath(file);
  if (!target) return { error: 'bad file name' };
  if (!listOrphanPhotos().some((o) => o.file === target.safe)) {
    return { error: 'photo is referenced by a recipe (or already gone)' };
  }
  fs.unlinkSync(target.full);
  return { deleted: target.safe };
}

/** Point a node's photo at an orphaned upload (relink). */
export function relinkOrphanPhoto(file, nodeId) {
  const target = safePhotoPath(file);
  if (!target) return { error: 'bad file name' };
  if (!listOrphanPhotos().some((o) => o.file === target.safe)) {
    return { error: 'photo is referenced by a recipe (or already gone)' };
  }
  const node = getNode(Number(nodeId));
  if (!node) return { error: 'recipe version not found' };
  getDb().prepare('UPDATE nodes SET photo = ? WHERE id = ?')
    .run(`/api/photos/${target.safe}`, node.id);
  return { node: getNode(node.id) };
}
