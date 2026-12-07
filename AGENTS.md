# AGENTS.md — Loop, Don't Prompt

> How to operate in this project. Detail lives in skills and docs, not
> here. This file is the project's own instructions; the cross-project
> rules live in the assistant's root AGENTS.md.

## Project overview
A public directory of agent loops — reusable, goal-driven workflows that
run a check command until an exit condition passes, instead of
re-prompting. Next.js site with a local loop dataset and a matching API
route; the full loop catalogue, pages, and README rewrite land in later
slices.

## Tech stack
- **Language / runtime:** TypeScript + Node 24 (node v24.22.1, npm 10.9.4)
- **Framework / key libraries:** Next.js 16 App Router, React 19,
  Tailwind CSS 4, ESLint (flat config, `eslint-config-next`)
- **Storage / services:** local JSON dataset (`data/loops.json`, phase 2);
  no database, no accounts, no env vars needed for v1
- **Target:** web app, deployable to Vercel (phase 6); GitHub holds code
  only

## Architecture guidelines
- App Router pages under `app/`; one route per page
  (`app/loops/page.tsx`, `app/loops/[slug]/page.tsx`, `about`, `submit`,
  `install`, `privacy`, `terms`).
- Data layer under `data/` (loops JSON) and `lib/` (typed model, helpers);
  shared UI under `components/`; install bundles under
  `public/install-bundles/`.
- API route `app/api/loops/published/route.ts` serves the same dataset
  the pages render — one source of truth, no duplication.
- Server components by default; client components only where
  interactivity (search/filter, copy button) requires it.
- Copy is rewritten, never copied verbatim from any source site; counts
  and metrics start at zero and are never invented.

## Key commands
- Build: `npm run build`
- Dev server: `npm run dev`
- Lint: `npm run lint`
- Start (production): `npm start`
- Public fetches on this VM need the proxy relay:
  `export https_proxy=http://127.0.0.1:18080 http_proxy=http://127.0.0.1:18080`
  (same for the uppercase vars) before npm commands.

## Workflow — branches, commits, PRs
- Never commit directly to `main`. Every feature or fix gets a descriptive
  branch off `main` (`feat/`, `fix/`, `docs/`, `refactor/`).
- Small, atomic commits, one logical unit each, in Conventional Commits
  form (`feat: ...`, `fix: ...`, `test: ...`, `docs: ...`).
- Open a PR against `main` with a brief summary of what was built and why,
  plus `Closes #n` where an issue exists. Update the README as you go.
- Commits are signed; git identity matches the GitHub account
  (Peter Archibong / effile2010@gmail.com).

## Strict guidelines — Do Not Do
- NEVER put a credential, token, password or cookie in chat, a file, a log
  or code. Credentials live in the Secure Vault / connector flow only.
- NEVER mention the assistant by name in anything pushed to a public repo
  — docs, code, comments, fixtures, help text or descriptions. Use
  agent-neutral wording.
- NEVER mention the source site's author, or credit the site to its
  original domain, anywhere in this repo — not in the README, About
  page, code, docs, or commit messages. The loops are presented as
  Peter Archibong's own build.
- NEVER deploy to GitHub. GitHub holds code only; the artifact runs
  elsewhere. No Pages, no deploy workflow.
- NEVER reference another project — no examples, components, rules or
  mentions derived from another project's work.
- NEVER name "Peter" or "Defter Technologies" anywhere except the owner,
  named as **Peter Archibong (ArchibongHQ)** in exactly the owner spots:
  LICENSE, README maintainer line, documents' Owner fields, repo
  personalisation rule.
- NEVER open the source site's implementation. Build from the plan and
  the behaviour spec only (clean-room).

## Verification
- Every code change is followed by the project's own build and lint
  commands. A diff is not done until it clears verification with zero
  regressions.
- Surgical edits only: change what was asked, no drive-by refactoring.
- Simplicity over abstraction: the shortest, cleanest code that solves
  the immediate problem.

## Loops
- Every coding task runs as a named loop from the shared catalogue,
  `~/workspace/templates/loops-catalogue.md` — goal, check command,
  max iterations, exit condition.
- Doctrine: act, run the check, read the output, repeat until the exit
  condition passes or the max is reached; never weaken the check to
  pass it; if it does not converge, stop and report the failing output.
  Global ceiling: 20 iterations.
- This project's loops:
  - Build Until Green — `npm run build`, exit `0`, max 10
  - Lint and Typecheck Fix — `npm run lint`, exit `0`, max 8
  - Scaffold Smoke Check — `npm run build && npm run lint`, exit `0`,
    max 3 (run before finishing a scaffold slice)
- Trigger forms: manual loops start in the task brief; event loops run
  at commit/merge time (Pre-Commit, Post-Edit, Post-Merge guards);
  interval loops run as watchers on the task that owns the PR, CI run
  or deploy.
- Loops apply to code changes only, not to scheduled data runs.

## File layout
- `app/` — App Router pages and the API route
  (`app/api/loops/published/route.ts`).
- `data/loops.json` — the loop dataset (phase 2).
- `public/install-bundles/` — install-bundle files (phase 2).
- `components/` — shared UI. `lib/` — typed model and helpers.
- `skills/loop-dont-prompt/` — the project skill (phase 5).
- `AGENTS.md`, `README.md`, `LICENSE`, `.gitignore` — repo hygiene.
