#!/bin/sh
# Back up ALL section databases (recipes.db, rise.db, drinks.db, bread.db, shopping.db)
# AND uploaded photos together — one without the other leaves broken photo
# links. Creates a dated .tar.gz.
#
# On the Pi (data lives in the Docker volume, so run it inside the
# container, then copy the archive out):
#
#   docker compose exec recipe sh scripts/backup.sh
#   docker compose cp recipe:/app/data/backups ./recipe-backups
#
# Running the site directly (npm run dev/start):  sh scripts/backup.sh
# Override locations with DATABASE_PATH / BACKUP_DIR if needed.
set -eu

DB_PATH="${DATABASE_PATH:-data/recipes.db}"
DATA_DIR="$(dirname "$DB_PATH")"
BACKUP_DIR="${BACKUP_DIR:-$DATA_DIR/backups}"
STAMP="$(date +%Y%m%d-%H%M%S)"
ARCHIVE="$BACKUP_DIR/recipe-backup-$STAMP.tar.gz"

mkdir -p "$BACKUP_DIR" "$DATA_DIR/uploads"
BACKUP_DIR="$(cd "$BACKUP_DIR" && pwd)"
ARCHIVE="$BACKUP_DIR/recipe-backup-$STAMP.tar.gz"

# Flush the SQLite WAL into the main .db file so the tar is consistent
# even while the site is running. Best-effort: backup still proceeds.
if command -v node >/dev/null 2>&1 && [ -f "$DB_PATH" ]; then
  DATABASE_PATH="$DB_PATH" node -e "
    const { DatabaseSync } = require('node:sqlite');
    const db = new DatabaseSync(process.env.DATABASE_PATH);
    db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
    db.close();
  " 2>/dev/null || echo "note: WAL checkpoint skipped"
fi

# Archive the db (+ any wal/shm leftovers) and uploads/, paths relative
# to the data dir so restore is a plain extract into a fresh data dir.
# backups/ itself is excluded.
cd "$DATA_DIR"
# Every section database that exists, plus wal/shm leftovers.
DB_FILES=""
for f in recipes.db rise.db drinks.db bread.db shopping.db; do
  for suffix in "" "-wal" "-shm"; do
    [ -f "./$f$suffix" ] && DB_FILES="$DB_FILES ./$f$suffix"
  done
done
tar -czf "$ARCHIVE" \
  --exclude='./backups' \
  $DB_FILES \
  ./uploads

echo "Backup written: $ARCHIVE"
echo "Restore: stop the site, extract into the data dir, start again:"
echo "  tar -xzf recipe-backup-$STAMP.tar.gz -C <data-dir>"
