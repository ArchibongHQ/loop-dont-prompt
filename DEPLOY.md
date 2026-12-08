# Deploy — Loop, Don't Prompt

How to deploy this site to Vercel. The repo is deploy-ready; the actual
deploy is the owner's call, later — this document only makes the repo
ready for it.

## Environment variables

**None are needed for v1.** The site serves a local dataset
(`data/loops.json`) and a matching API route; there is no database, no
accounts, and no third-party service. Leave the Vercel environment
variables empty. (If a later phase adds a service that needs a key, it
goes in the Vercel dashboard, never in this repo.)

## Prerequisites

- A Vercel account (sign up at vercel.com — free Hobby plan is enough
  for v1).
- This repo on GitHub as `loop-dont-prompt` (public). GitHub holds the
  code only — there is no deploy workflow and no GitHub Pages in this
  repo; Vercel is the deployment target.
- The repo's `main` branch builds cleanly (`npm run build` exits 0,
  `npm run lint` clean).

## Deploy steps

1. In the Vercel dashboard: **Add New → Project → Import** the
   `loop-dont-prompt` GitHub repository.
2. Framework preset: **Next.js** (Vercel auto-detects it from
   `vercel.json`; confirm the preset reads "Next.js" before deploying).
3. Build command: leave the default (`npm run build`). Output directory:
   leave the default (Next.js handles it).
4. Environment variables: none (see above).
5. Click **Deploy**. The first deploy builds `main` and gives the site a
   `*.vercel.app` URL. Add a custom domain later from the Vercel
   dashboard if wanted — nothing in the repo needs to change for that.

## Verify after deploy

Check each of these on the live URL:

- [ ] Home page renders (`/` — tagline, trending loop, featured loops).
- [ ] Browse lists all 68 loops (`/loops`).
- [ ] A loop detail page renders (e.g. `/loops/ship-pr-until-green` —
      goal, check command, exit condition, steps, copy-kickoff button).
- [ ] The API returns all 68 loops: `GET /api/loops/published`
      returns a JSON array of length 42.
- [ ] About, Submit, Install/Fork, Privacy and Terms pages all render.

## Local build check (before pushing)

From a clean clone, this is the gate that proves the repo is
deploy-ready:

```bash
npm install
npm run build   # must exit 0
npm run lint    # must be clean
npx vercel build  # Vercel's own build check; must exit 0
```

## Redeploys

Vercel redeploys automatically on every push to `main`. Preview
deployments are created for pull requests automatically — no extra
setup in this repo.
