# GusKitchenAI

Open-source smart kitchen display powered by Raspberry Pi, Python, and AI. Includes calendar, recipes, voice control, and custom kitchen apps.

## Structure

```text
GusKitchenAI/
├── compose.yml        Starts ALL sites with one command
├── .devcontainer/     One dev workshop for the whole repo (VS Code)
└── sites/
    └── recipe/        Recipe Branches website (Next.js)
        ├── Dockerfile     How this site is built and served
        └── .devcontainer/ Focused workshop for just this site
```

Each website lives in `sites/<name>/` with its own `Dockerfile`. The root
`compose.yml` is the conductor that builds and starts every site together.

## Run everything (like a server / on the Pi)

```bash
docker compose up --build
```

- Recipe site: <http://localhost:3000>

## Work on one site (no Compose needed)

Open `sites/recipe/` in VS Code and choose **Dev Containers: Reopen in
Container**, then:

```bash
npm run dev
```

Or open the repo root in VS Code and reopen in the root dev container to
work across all sites; from there `docker compose up --build` also works.
