# Recipe Branches

**Cook it. Branch it. Keep what worked.**

A recipe website built like Git: every recipe has a main version, and every
variation is a **branch** that records what changed, why, and whether the
result was better, about the same, or worse.

- Clean recipe pages — photo/banner, ingredients and process always in the
  same place. No long story before the recipe, no pop-ups.
- **Cook mode** — one step at a time, big text, Next/Back, ingredients for
  that step, screen stays awake.
- **Tap-to-convert units** — tap `1 cup` and change that ingredient to ml,
  fl oz, tbsp, tsp, grams or oz (density table included for common foods).
- **Dietary labels per version** — Vegetarian, Vegan, Plant-based,
  Gluten-free, Dairy-free, Egg-free, Nut-free. A branch can be vegan even
  when the main recipe is not; new branches inherit the parent's labels.
- **Intelligent search across main + branches** — try
  `waffles with plant based milk`, `vegan waffles`, or `waffles no egg`.
  Matching branches rank first, with why-they-match; the rest sit below
  under "Close, but doesn't fit".
- **Six themes** with a small per-theme banner (art lives only in the
  banner): Current green, Warm bakery, Clean minimal, Dark kitchen,
  Editorial cookbook, Brazilian tropical. Your choice is remembered.
- **No conventional ads.** The only ad shape is a labeled sponsored
  ingredient slot (see the butter line) — brand name plus a "sponsored"
  label, generic ingredient always visible.
- **API-first** — REST JSON endpoints (below) so future front ends
  (Alexa voice, TV app, mobile app) connect to the same core.
- **First-login terms screen** — demo sign-in (Google login is still a
  placeholder) shows a one-time welcome screen with plain-language Terms /
  Privacy summaries, an unchecked "I agree" box and a separate 13+
  confirmation. Accepting records who, when and the terms version
  (`terms_v1`) in SQLite; later sign-ins skip it.

Stack: Next.js (App Router, JavaScript) + SQLite (built into Node via node:sqlite — no native modules to compile). Node 22+.

---

## Run it — pick ONE option

### Option A: GitHub Codespaces (easiest, nothing to install)

1. Create the GitHub repo and push this project (see "Put it on GitHub").
2. On the repo page, click the green **Code** button → **Codespaces** tab →
   **Create codespace on main**.
3. Wait while it builds. The dev container automatically installs Node 22,
   runs `npm install`, and seeds the database with the waffles example.
4. In the terminal at the bottom, run:

   ```bash
   npm run dev
   ```

5. A popup says port 3000 is available — click **Open in Browser**.
   (Or open the **Ports** tab and click the globe icon next to 3000.)

### Option B: VS Code Dev Container on your computer

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/)
running, and VS Code with the **Dev Containers** extension
(`ms-vscode-remote.remote-containers`).

1. Open this project folder in VS Code.
2. Press `Ctrl+Shift+P` (Mac: `Cmd+Shift+P`), type
   **Dev Containers: Reopen in Container**, press Enter.
3. Wait for the first build — it installs everything inside the container
   (Node 22, `npm install`, database seed). Your computer stays clean.
4. In the VS Code terminal, run `npm run dev`.
5. Open <http://localhost:3000> in your browser.

### Option C: Plain local (no Docker)

1. Install Node 22 or newer from <https://nodejs.org> (LTS is fine).
2. In a terminal, inside this folder:

   ```bash
   npm install
   npm run dev
   ```

3. Open <http://localhost:3000>.

The database file is created and seeded automatically on first run
(`data/recipes.db`). `npm run seed` does the same thing explicitly and is
safe to run again — it only seeds an empty database.

### Option D: Docker Compose (run it like a server)

Compose lives at the **GusKitchenAI repo root** and starts every site:

```bash
cd ../..   # repo root
docker compose up --build
```

Then open <http://localhost:3000>. Data persists in a Docker volume.
This is also the shape you would deploy to a rented VPS later.

---

## Put it on GitHub

1. On github.com, click **New repository**. Name it e.g. `recipe-branches`.
   Do **not** add a README/.gitignore there (this project already has them).
2. This folder is already a git repo with an initial commit. Connect it to
   your new repo and push (replace `YOUR-USERNAME`):

   ```bash
   git remote add origin https://github.com/YOUR-USERNAME/recipe-branches.git
   git branch -M main
   git push -u origin main
   ```

3. Now Option A (Codespaces) works, and anyone can clone it and use
   Option B/C/D.

If git asks who you are on your own machine, set it once:

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
```

---

## Using the site

- **Home** shows each recipe's family tree. Every branch card shows the
  verdict (Better / About the same / Worse), star rating, dietary badges,
  why it exists, and the ingredient diff vs its parent.
- **Search** understands dish + requirements. Examples:
  `waffles with plant based milk`, `vegan waffles`, `waffles no egg`,
  `gluten-free waffles`, `better waffles`.
- **Open** a version for the clean recipe page. Tap any amount to convert
  its unit; "Convert all to grams" flips the whole list.
- **Start cooking** enters cook mode: one step, big text, Next/Back,
  progress bar, and the ingredients needed for that step. At the end it
  invites you to save any change you made as a branch.
- **Branch this recipe** copies ingredients, steps and labels from the
  parent — change only what you changed in the kitchen, pick a verdict and
  rating, save. The diff is recorded automatically.
- **Add recipe** creates a new main recipe. Ingredients are one per line as
  `amount unit name` (e.g. `2 cup all-purpose flour`, `0.5 cup butter, melted`);
  steps are one per line.
- **Theme** switcher (top right) tries the six looks on the same page.
- **Sign in (demo)** on the home page signs in a demo user. The first time,
  a welcome screen (`/welcome`) asks you to agree to the Terms/Privacy
  summaries and confirm you are 13+; Continue stays disabled until both
  boxes are checked. Sign out and back in — the screen is skipped, because
  the acceptance is recorded. "Reset demo" on the home page forgets the
  acceptance so you can see the first-login screen again (deleting
  `data/recipes.db` and re-seeding does the same).

---

## API (for future front ends: Alexa, TV, mobile…)

The website is just the first client. Everything reads/writes through JSON:

| Endpoint | What it does |
| --- | --- |
| `GET /api/recipes` | All recipes with their full branch trees |
| `POST /api/recipes` | Create a main recipe `{title, description?, labels?, ingredients?, steps?}` |
| `GET /api/nodes` | Every version (main + branches), flat — easy to sync |
| `GET /api/nodes/:id` | One version + parent, children, ingredient diff |
| `POST /api/nodes/:id/branches` | Create a branch `{name, reason?, note?, verdict?, rating?, labels?, ingredients?, steps?}` (omitted fields inherit from parent) |
| `GET /api/search?q=...` | Intelligent search: `{query, fitting: [{node, why, score}], close: [...]}` |
| `GET /api/auth/session` | Demo sign-in state + whether terms acceptance is still needed |
| `POST /api/auth/demo-login` | Demo sign-in (placeholder for Google); sets the session cookie |
| `POST /api/auth/accept-terms` | Record acceptance `{agree: true, ageConfirmed: true}` → who/when/`terms_v1` |
| `POST /api/auth/sign-out` | Clear the session cookie (acceptance record remains) |
| `POST /api/auth/reset-demo` | Demo only: forget acceptances so the welcome screen shows again |

Ingredient shape: `{ "amount": 0.5, "unit": "cup", "name": "butter", "note": "melted" }`
(a sponsored slot adds `"sponsored": { "brand": "…" }`).
Step shape: `{ "text": "…", "ingredients": ["butter", "milk"] }`.

Example Alexa flow this enables: "Alexa, ask Recipe Branches for waffles
with plant-based milk" → `GET /api/search` → read the top branch → step
through it with Next/Back → "I don't have butter" → search again for a
branch without it.

---

## Google login + first-login terms screen

The home page "Continue with Google (demo)" button signs in a fixed demo
user — no real OAuth yet, and no passwords are handled anywhere in this
project. Keep it that way: Google checks the password and sends back only
name, email and photo.

**First-login flow (already implemented, demo identity):**

1. First sign-in redirects to `/welcome`: a plain-language summary,
   expandable Terms and Privacy *summaries* (short summaries only — replace
   with links to full documents before a public launch), an unchecked
   "I agree to the Terms of Service and Privacy Policy" checkbox, a
   separate unchecked "I confirm I am 13 or older" checkbox, and a Continue
   button disabled until both are checked.
2. Accepting writes a row to the SQLite `terms_acceptances` table:
   `user_id`, name, email, `terms_version` (`terms_v1`), `age_confirmed`,
   and the `accepted_at` timestamp. That row is the proof of who accepted
   what, when.
3. Later sign-ins skip the screen. Sign-out only clears the session cookie;
   the acceptance record remains.
4. If the terms change materially, bump `CURRENT_TERMS_VERSION` in
   `lib/terms.js` (e.g. to `terms_v2`) — everyone on the old version sees
   the welcome screen again on their next sign-in.
5. To demo it again: "Reset demo" on the home page, or delete
   `data/recipes.db` and run `npm run seed`.

The welcome summary and the add-recipe/branch forms also carry the
copyright guidance: in the US, ingredient lists and simple directions
generally aren't copyrightable, but stories, creative explanations and
photos are — so post your own words and photo, and credit what inspired you.

**Connecting real Google login later** — the flow above stays identical;
only the identity source changes. After Supabase Auth / Auth.js returns the
Google user, check `terms_acceptances` for that user id + current version:
missing or old → redirect to `/welcome`; current → straight in. Delete the
demo-login/reset-demo endpoints at that point.

Two free ways to turn Google login on:

**Supabase Auth (easiest, free up to 50,000 monthly active users)**

1. Create a free project at supabase.com.
2. Authentication → Providers → enable **Google**; paste a Google OAuth
   client ID/secret from Google Cloud Console (APIs & Services →
   Credentials → OAuth client ID → Web application; add Supabase's callback
   URL as an authorized redirect URI).
3. Put `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in
   `.env.local` (see `.env.example`), install `@supabase/supabase-js`, and
   replace the placeholder button with `supabase.auth.signInWithOAuth({ provider: 'google' })`.

**Auth.js (self-hosted on your VPS, free forever)**

1. `npm install next-auth`, add a Google provider with
   `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` from Google Cloud Console.
2. Add the redirect URI `https://your-domain/api/auth/callback/google`.

GitHub login can be added the same way in both — a natural fit for a
branching audience.

---

## Project structure

```
app/                  Pages (home/tree+search, recipe, cook, new, branch, welcome)
app/api/              REST JSON API (recipes, nodes, branches, search, auth demo)
components/           Banner, ThemeSwitcher, IngredientList, CookMode, forms,
                      AuthPanel, TermsAcceptance
lib/db.js             SQLite access, seeding, ingredient diffs, terms acceptances
lib/terms.js          Current terms version (terms_v1) + demo user
lib/auth-session.js   Demo session cookie helpers (placeholder for real auth)
lib/seed-data.js      Waffles example tree + dietary label list
lib/search.js         Intelligent main+branch search (rules + ingredient knowledge)
lib/units.js          Unit conversion + density table + human formatting
scripts/seed.mjs      Database seed (idempotent)
.devcontainer/        Dev Container: Node 22, install+seed on create, port 3000
Dockerfile            Production image (started by ../../compose.yml)
data/recipes.db       SQLite database (created on first run, git-ignored)
```

## How search and labels work (no AI required)

Ingredient checking is rules + a dictionary, not an AI model: each version
stores its full ingredient list and dietary labels, branches inherit and
adjust, and search parses the query into dish + requirements
(plant-based milk = almond/oat/soy/coconut milk, "no egg" = Egg-free, …),
then ranks by verdict and rating. AI is an optional later layer for parsing
messy pasted recipes, classifying unknown ingredients once (then caching),
and forgiving natural-language queries — the core stays deterministic
and free.

## Next steps

1. **Postgres** when you outgrow SQLite (same tables; Supabase gives you
   Postgres + Google login + photo storage in one free project).
2. **Google login** (above), then per-user recipes and private branches.
3. **Deploy**: free tier (Vercel + Supabase) or your own VPS
   (`docker compose up` behind Caddy/Nginx with HTTPS), point your domain.
4. **Photos** per version/attempt, **serving scaler**, **shopping list**,
   **Alexa skill** on top of the API.

## Backup and restore (database + photos together)

Recipes live in `data/recipes.db`; uploaded photos live in
`data/uploads/` next to it. Back up **both together** or photo links
break. `scripts/backup.sh` makes one dated archive with both:

On the Pi (data is in the Docker volume, so run inside the container,
then copy the archive out to the host):

```sh
docker compose exec recipe sh scripts/backup.sh
docker compose cp recipe:/app/data/backups ./recipe-backups
```

Running directly with npm: `sh scripts/backup.sh`
(archive lands in `data/backups/`).

Restore: stop the site, extract the archive into the data directory,
start again. In Docker that is:

```sh
docker compose down
docker run --rm -v guskitchenai_recipe-data:/app/data -v "$PWD/recipe-backups:/backup" \
  alpine sh -c 'cd /app/data && tar -xzf /backup/recipe-backup-YYYYMMDD-HHMMSS.tar.gz'
docker compose up -d
```

(Check the exact volume name with `docker volume ls` — it is prefixed
with the Compose project name.)

### Optional later: real folders instead of a Docker volume

Not done automatically, because switching `compose.yml` from the
`recipe-data` volume to a bind mount (`./sites/recipe/data:/app/data`)
without moving the data first would make the site start empty on the
Pi. Safe order if you ever want it: back up (above), `docker compose
down`, extract the backup into `sites/recipe/data/`, change the volume
line in `compose.yml` to the bind mount, `docker compose up --build`,
and verify recipes + photos before deleting the old volume.

---

## One site, four sections, four databases (2026-12-29)

Recipes, **Rise** (`/rise`), **Drinks** (`/drinks`) and **Bread** (`/bread`)
are sections of this one site (banner icons switch sections), each with its
**own separate SQLite file** in the same data directory / `recipe-data`
volume — no cross-database joins:

| Section | Route | Database |
|---|---|---|
| Recipes | `/` | `data/recipes.db` (`DATABASE_PATH`) |
| Rise | `/rise`, API `/api/rise/batches` | `data/rise.db` |
| Drinks | `/drinks` (coming soon) | `data/drinks.db` |
| Bread | `/bread` (coming soon) | `data/bread.db` |

Rise was ported from the old standalone `sites/rise` site (sprouts, ferments,
bread starter: icon-step journey, Next button with due timers, Now card,
"Is this normal?", jar diary, rename/delete, starter loops). It started
with a fresh `rise.db` — there was no old Rise data to migrate.
`scripts/backup.sh` now archives all four databases plus uploads together.

**Old Rise site:** `sites/rise` code and its container/volume are untouched.
Once the merged Rise section is verified on the Pi, the old service can be
stopped with `docker compose stop rise` (port 3001 then serves nothing).
Do not use `docker compose down -v` — that would delete volumes.
