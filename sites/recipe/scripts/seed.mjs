// Seeds the SQLite database with the waffles example tree.
// Safe to run repeatedly: it only seeds when the database is empty.
// The app also auto-seeds on first run, so this is mainly for setup scripts.
import { getDb } from '../lib/db.js';

const db = getDb();
const recipes = db.prepare('SELECT COUNT(*) AS c FROM recipes').get().c;
const nodes = db.prepare('SELECT COUNT(*) AS c FROM nodes').get().c;
console.log(`Database ready: ${recipes} recipe(s), ${nodes} version(s) (main + branches).`);
