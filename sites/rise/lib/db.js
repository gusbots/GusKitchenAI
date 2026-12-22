import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { PRESETS } from './presets.js';

let db;
export function getDb() {
  if (db) return db;
  const dbPath = process.env.DATABASE_PATH || path.join(process.cwd(), 'data', 'rise.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  db = new DatabaseSync(dbPath);
  db.exec(`
    CREATE TABLE IF NOT EXISTS batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      preset TEXT NOT NULL,
      name TEXT NOT NULL,
      step INTEGER NOT NULL DEFAULT 0,
      repeats_done INTEGER NOT NULL DEFAULT 0,
      cycle INTEGER NOT NULL DEFAULT 1,
      due_at TEXT,
      finished INTEGER NOT NULL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      batch_id INTEGER NOT NULL,
      text TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);
  return db;
}

function decorate(row) {
  const preset = PRESETS[row.preset];
  return { ...row, presetData: preset, events: getDb().prepare(
    'SELECT * FROM events WHERE batch_id = ? ORDER BY id DESC LIMIT 20').all(row.id).map((e) => ({ ...e })) };
}

export function listBatches() {
  return getDb().prepare('SELECT * FROM batches ORDER BY finished, id').all().map((r) => decorate({ ...r }));
}

export function createBatch(presetKey, name) {
  const preset = PRESETS[presetKey];
  if (!preset) return null;
  const d = getDb();
  const id = d.prepare('INSERT INTO batches (preset, name) VALUES (?, ?)')
    .run(presetKey, name || preset.name).lastInsertRowid;
  d.prepare('INSERT INTO events (batch_id, text) VALUES (?, ?)').run(id, `Started ${preset.name}`);
  return decorate({ ...d.prepare('SELECT * FROM batches WHERE id = ?').get(id) });
}

export function actBatch(id) {
  const d = getDb();
  const row = { ...d.prepare('SELECT * FROM batches WHERE id = ?').get(id) };
  if (!row.id || row.finished) return null;
  const preset = PRESETS[row.preset];
  const step = preset.steps[row.step];
  d.prepare('INSERT INTO events (batch_id, text) VALUES (?, ?)').run(id, step.action.replace(' ✓', ''));
  let { step: s, repeats_done, cycle, finished } = row;
  if (step.repeat && repeats_done + 1 < step.repeat) {
    repeats_done += 1;
  } else if (s + 1 < preset.steps.length) {
    s += 1; repeats_done = 0;
  } else if (preset.loops) {
    s = 0; repeats_done = 0; cycle += 1;
  } else {
    finished = 1;
  }
  const next = preset.steps[s];
  const due = finished || !next.hours ? null
    : new Date(Date.now() + next.hours * 3600e3).toISOString();
  d.prepare('UPDATE batches SET step=?, repeats_done=?, cycle=?, finished=?, due_at=? WHERE id=?')
    .run(s, repeats_done, cycle, finished, due, id);
  return decorate({ ...d.prepare('SELECT * FROM batches WHERE id = ?').get(id) });
}

export function deleteBatch(id) {
  const d = getDb();
  d.prepare('DELETE FROM events WHERE batch_id = ?').run(id);
  d.prepare('DELETE FROM batches WHERE id = ?').run(id);
  return true;
}
