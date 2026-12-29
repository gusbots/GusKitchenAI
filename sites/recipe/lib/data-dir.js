import path from 'path';

// One site, five sections, five separate SQLite files — all in the same
// data directory (the recipe-data Docker volume on the Pi):
//   recipes.db  Recipes   (path from DATABASE_PATH, unchanged)
//   rise.db     Rise
//   drinks.db   Drinks
//   bread.db    Bread
//   shopping.db Shopping list
// No cross-database joins: each section opens only its own file.
export function dataDir() {
  const recipesPath = process.env.DATABASE_PATH
    || path.join(process.cwd(), 'data', 'recipes.db');
  return path.dirname(recipesPath);
}

export function sectionDbPath(name) {
  const envKey = `${name.toUpperCase()}_DATABASE_PATH`;
  return process.env[envKey] || path.join(dataDir(), `${name}.db`);
}
