// Drinks and Bread sections: each gets its OWN SQLite file
// (data/drinks.db, data/bread.db) from day one, so the one-site /
// four-databases structure is real even while the sections are
// "coming soon" placeholders. Schema grows here when they are built.
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import path from 'node:path';
import { sectionDbPath } from './data-dir.js';

const open = {};

export function getSectionDb(name) {
  if (open[name]) return open[name];
  const dbPath = sectionDbPath(name);
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS section_meta (
      key TEXT PRIMARY KEY,
      value TEXT
    );
    INSERT OR IGNORE INTO section_meta (key, value) VALUES ('section', '${name}');
    INSERT OR IGNORE INTO section_meta (key, value) VALUES ('status', 'coming-soon');
  `);
  open[name] = db;
  return db;
}
