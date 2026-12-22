# Rise

Sprouts, ferments and bread starter — everything alive on your counter.
Friendly infographic layout: jar cards, an icon journey path per batch,
one big "Now" action, and an "Is this normal?" help panel.

## Run it
- Whole kitchen: from the repo root, `docker compose up --build`, then
  open http://localhost:3001 (or the Pi's IP:3001).
- Just Rise: open this folder in VS Code, reopen in dev container,
  `npm run dev`, open http://localhost:3000.

Data lives in SQLite (`data/rise.db`, or `DATABASE_PATH` in Docker).
