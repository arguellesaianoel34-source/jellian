# Jelian Grace Dela Cruz — Portfolio

Personal portfolio site for a General Virtual Assistant. React + TypeScript +
Vite, styled with Tailwind CSS v4, with an optional Supabase-backed admin area
for reviews and contact messages.

**Live:**
- GitHub Pages — https://arguellesaianoel34-source.github.io/jellian/
- Vercel — https://jellian-vwa1.vercel.app/

## Local development

```bash
npm install
cp .env.example .env   # then fill in VITE_SUPABASE_ANON_KEY
npm run dev
```

The public site works without Supabase — it falls back to the static content in
`src/data/content.ts`. The `/admin` area needs the env vars to be set.

## Environment

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Anon public key (safe in the browser; guarded by Row-Level Security) |

Never put the `service_role` key or a `postgres://` connection string here —
this is a browser app and would expose them to every visitor.

Database schema lives in `supabase/schema.sql`.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds the site
and publishes it to GitHub Pages.

Two things must be configured in the repo for a deploy to fully succeed:

1. **Settings → Pages → Source: GitHub Actions**
2. **Settings → Secrets and variables → Actions**, add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY`. Without them the site still builds and the public
   pages render, but the admin area and review submissions are inert.

### Base path

The site is deployed to two hosts that mount it differently, so the base path is
resolved at build time rather than hardcoded:

| Host | Mounted at | How |
| --- | --- | --- |
| GitHub Pages | `/jellian/` | the workflow sets `BASE_PATH=/<repo>/` |
| Vercel | `/` | no `BASE_PATH`, so `vite.config.ts` defaults to `/` |
| `vite dev` | `/` | same default |

Everything downstream derives from it — asset URLs via `import.meta.env.BASE_URL`
and routing via the `basename` on `BrowserRouter` — so no other file needs to
change when adding a host. Set `BASE_PATH` if a new host serves from a subpath.

Asset filenames are pinned (`app.js`, `app.css`) rather than content-hashed.
Pages serves every response with `max-age=600` and no way to override headers, so
hashes buy no cache lifetime there while guaranteeing that a stale `index.html`
requests deleted filenames. `vercel.json` sets a shorter asset cache and an SPA
rewrite so `/admin` resolves on a refresh, which `404.html` handles on Pages.
