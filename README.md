# Loop, Don't Prompt

**Loop, Don't Prompt is a catalogue of reusable agent loops to help people using Claude, Codex or another coding agent finish repeatable work without rewriting the same prompt with a goal, a check command and an exit condition packed into each loop.**

**Status:** active · v0.1.0 · 75 loops, 9 with install bundles · no account, no API key, no database

[![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue.svg)](LICENSE)
[![Latest release](https://img.shields.io/github/v/release/ArchibongHQ/loop-dont-prompt)](https://github.com/ArchibongHQ/loop-dont-prompt/releases/latest)

**Stop prompting. Start looping.** Each loop packs a goal, a check command, and an exit condition into one kickoff prompt. Hand it to your agent and it keeps working — running the check, reading the result, trying again — until the job is actually finished or the round cap is reached.

```text
Loop: Ship PR Until Green
Goal: PR is open with all CI checks passing
Check between rounds: gh pr checks
Exit when: all PR checks are success
Max rounds: 10
Kickoff: Build the change, test it locally, push, open a PR, and keep
fixing CI until the checks are green — at most 10 rounds, checked
with `gh pr checks`.
```

**Try it:** [browse the live catalogue](https://loop-dont-prompt-archibonghq.netlify.app/loops) — or run the directory locally (Node 24, no keys or accounts needed):

```bash
git clone https://github.com/ArchibongHQ/loop-dont-prompt.git
cd loop-dont-prompt
npm install
npm run dev
```

Then open <http://localhost:3000>, browse `/loops`, copy a kickoff, and paste it into your agent. Prefer the hook files only? Download `loop-install-bundles-v0.1.0.zip` from the [latest release](https://github.com/ArchibongHQ/loop-dont-prompt/releases/latest).

**Safety line:** a loop never merges, deploys, sends, or spends on its own authority — the kickoff names the check and the exit condition, and the human keeps the final call on anything irreversible. Read a loop's guardrails before you run it.

## Contents

[What It Does](#what-it-does) · [Why I Built It](#why-i-built-it) · [Workflow](#workflow) · [Architecture](#architecture) · [Quick Start](#quick-start) · [Standard Procedure](#standard-procedure) · [Agent Skill](#agent-skill) · [Configuration, Privacy and Safety](#configuration-privacy-and-safety) · [All 75 Loops](#all-75-loops) · [Repository Map](#repository-map) · [Development](#development) · [Status and Roadmap](#status-and-roadmap) · [Contributing](#contributing) · [Licence](#licence)

## What It Does

- **75 loops across 15 categories** — Testing (16), Security (9), CI (6), Review (6), Maintenance (6), Automation (5), Quality (5), Git (4), Performance (4), API (3), Debugging (3), DevOps (3), Planning (3), Docs (1), Database (1). Counts verified against `data/loops.json`.
- **Every loop is complete, not a teaser:** goal, copy-paste kickoff prompt, check command, exit condition, round cap, first step, steps, guardrails, and worked examples.
- **Three trigger types:** 66 manual loops you start by pasting a kickoff, 6 interval loops that run on a timer, and 3 event loops that fire on a commit, an edit batch, or a merge.
- **9 install bundles** — hook files and scripts you drop at your project root so an event loop runs itself, with no prompt to paste.
- **Agent deeplinks** on each loop page, so the kickoff can open straight in your agent instead of copy-paste.
- **A JSON API and exports** over the same dataset the pages render: `/api/loops/published`, a versioned alias at `/api/v1/loops/published`, per-loop zip download at `/api/loops/<slug>/download`, and Markdown/CSV export at `/api/loops/export?format=md|csv`.
- **A submit form** (`/submit`) that opens a pre-filled GitHub issue for a new loop. Every submission is reviewed before it is published; nothing goes live unreviewed.

**What it deliberately does not do:** it does not run your agent for you, host your code, store your data, or track usage. There are no accounts in v1 and no copy counts — the directory starts with no usage numbers rather than invented ones. If you want a hosted agent runtime, this is not it; if you want proven workflow shapes to hand to the agent you already use, it is.

**Who it is for:** anyone who re-prompts a coding agent through the same fix-test-fix cycle and wants the re-prompting to become the agent's job, with a check command — not optimism — deciding when it is done.

## Why I Built It

**Problem.** A prompt is a single instruction. The agent runs it once, the tests still fail, and you write another prompt — and another. Everything learned from the last failure lives in your head, not in the instruction. The human becomes the loop.

**Decisions.**

1. **Goal + check + exit condition, every time.** A loop without a machine-checkable exit is just a longer prompt. The check command's output becomes the next pass's instructions, and the round cap guarantees the loop stops. Rejected: free-form "keep going until it works" prompts, which have no honest stopping rule.
2. **One dataset, many surfaces.** Pages, API, exports, and downloads all read `data/loops.json`, so they can never drift apart. Rejected: hand-written pages per loop, which rot the moment a loop changes.
3. **Plain text over a runtime.** A loop is text any agent that takes a prompt and runs shell commands can execute. Rejected: a proprietary runner or plugin format that locks the catalogue to one vendor.
4. **No invented proof.** No usage counts, no testimonials, no metrics that cannot be traced to a record. Rejected: the usual directory furniture of copy counts and star ratings with nothing behind them.
5. **Hook bundles for event loops.** Where a loop's trigger is an event, shipping the hook files beats asking the user to remember to paste. Rejected: manual-only loops for jobs that are inherently automatic.

**Outcome.** v0.1.0 shipped with all 75 loops, 9 install bundles in the release zip, the API, and the submit flow. Honest state: working and public, no usage numbers claimed because none are tracked.

**What it taught / what is next.** The check command is the product — loops with a crisp, fast check get reused; loops whose check is vague do not. Next work is sharper checks and more install bundles, not more loops for their own sake.

## Workflow

```mermaid
flowchart LR
  A[Browse the catalogue] --> B[Copy kickoff or open deeplink]
  B --> C[Paste into your agent]
  C --> D[Agent runs a pass]
  D --> E[Run the check command]
  E -->|fails: output becomes next pass| D
  E -->|passes, or round cap reached| F[Loop stops: report result]
  G[Install bundle at project root] --> H[Event fires: commit, edit, merge]
  H --> D
```

Text equivalent: browse, copy the kickoff (or install the bundle for an event loop), the agent works in passes, each pass ends by running the check, failures feed the next pass, and the loop stops only when the exit condition passes or the round cap is reached. The human gate sits at the end: merging, deploying, sending, or spending stays a human decision unless the loop's guardrails explicitly say otherwise — and you should read those guardrails first.

### A prompt asks once. A loop finishes the job.

| | A prompt | A loop |
| --- | --- | --- |
| You write | One instruction | One kickoff: goal, check, exit condition |
| The agent does | One pass | Pass after pass, until the check passes |
| When it fails | You write a new prompt | The check output becomes the next pass |
| When it stops | When you give up | When the exit condition passes, or the round cap is reached |

### Start here: Ship PR Until Green

The loop to try first. It takes a change from a branch to a mergeable pull request: build it, test it locally, push it, open the PR, and keep fixing whatever CI flags until every check is green. Goal: PR open with all CI checks passing · check: `gh pr checks` · exit: all PR checks are success · max 10 rounds. Copy its kickoff from `/loops/ship-pr-until-green` on the running site.

### Featured loops

- **Pre-Commit Guard** — blocks a commit while tests are red; fires on the commit event, install bundle included (3 files). Check: `npm test`.
- **Independent Verifier Pass** — build, lint, and tests re-run as a verifier that trusts only command output, never an earlier claim. Max 8 rounds.
- **Post-Edit Test Guard** — after each batch of edits, only the related tests run, and you do not move on until they pass; install bundle included (3 files).
- **Deploy Verification Loop** — hits health and smoke endpoints the way a user would; a failure means reading deploy logs and fixing or escalating. Max 8 rounds.
- **CI Failure Watcher** — watches the latest CI run, reads the logs on red, fixes the root cause, verifies locally, pushes again; install bundle included (2 files). Max 12 rounds.

### Install bundles: loops that run themselves

Nine loops ship install bundles. Download a bundle from the loop's detail page (or all nine from the [v0.1.0 release](https://github.com/ArchibongHQ/loop-dont-prompt/releases/tag/v0.1.0)), place the files at your project root where your agent reads its hooks, and restart the agent.

| Loop | Bundle files |
| --- | ---: |
| Ralph Story Executor | 4 |
| Post-Merge Regression Guard | 3 |
| Pre-Commit Guard | 3 |
| Post-Edit Test Guard | 3 |
| CI Failure Watcher | 2 |
| Guardrails Learning Loop | 1 |
| Reflexion Debug Loop | 1 |
| Spec-First Ship | 1 |
| Test Until Green | 1 |

### Works with your agent

A loop is plain text, so it runs in any agent that takes a prompt and runs shell commands — Claude Code, Cursor, Codex, Gemini CLI, OpenCode, or any coding agent with the same two abilities. Per-loop compatibility is recorded in the dataset (`compatible_agents`); the catalogue as a whole is agent-agnostic by design.

## Architecture

| Component | What it owns |
| --- | --- |
| `data/loops.json` | The single source of truth: all 75 loops with goal, kickoff, check, exit condition, steps, guardrails, examples |
| `lib/loops.ts` | Typed `Loop` model and dataset access (`getAllLoops`, `getLoopBySlug`) |
| `lib/api-shape.ts` | Reference-compatible camelCase API fields alongside the stored snake_case keys |
| `app/` | Next.js App Router pages: home, `/loops` browse with search/filter, `/loops/[slug]` detail, about, submit, install, privacy, terms |
| `app/api/` | Published-loops API, versioned alias, per-loop zip download, Markdown/CSV export |
| `components/` | Shared UI; server components by default, client components only where interaction requires it |
| `public/install-bundles/` | Hook files for the 9 bundle loops |
| `skills/loop-dont-prompt/` | The project skill: how to build, run, verify, and extend the site |
| `scripts/verify-data.mjs` | Dataset gate: shape, factual-field, and prose assertions over all 75 loops |

**Stack, and why:** TypeScript on Node 24 (typed dataset, one language end to end) · Next.js 16 App Router with React 19 (server-rendered catalogue, API routes in the same app) · Tailwind CSS 4 (utility styling, no component-library lock-in) · ESLint flat config. No database, no accounts, no environment variables for v1 — the dataset is a file in the repo, reviewed like code.

**Data flow:** `data/loops.json` is read at build/request time by the pages and the API; nothing a visitor does writes back except the submit form, which opens a GitHub issue in this repo. No analytics, no tracking, no third-party calls from the site.

**Principles the build enforces:**

- **Check or it did not happen** — every loop carries a check command and exit condition; the dataset verifier fails loops that lack them without a stated reason.
- **Never weaken the check to pass it** — guardrails in each loop say so, and the round cap stops runaway runs.
- **No invented numbers** — counts start at zero and stay unclaimed until a record exists.
- **Clean-room copy** — descriptive prose is written for this catalogue; factual fields (slug, goal, check, exit) are exact.
- **GitHub holds code only** — no GitHub Pages, no deploy workflow in this repo; deployment is a separate, owner-chosen step (see [DEPLOY.md](DEPLOY.md)).

## Quick Start

Prerequisites: Node 24 and npm. No account, API key, or environment variable is needed, and nothing in setup costs money.

```bash
git clone https://github.com/ArchibongHQ/loop-dont-prompt.git
cd loop-dont-prompt
npm install
npm run dev
```

Expected result: the site serves at <http://localhost:3000> — home page with the trending and featured loops, `/loops` listing all 75, and `/api/loops/published` returning the full dataset as JSON.

Production build and lint:

```bash
npm run build   # production build; must exit 0
npm run lint    # ESLint; must be clean
npm start       # serve the production build
```

**First failure you are likely to hit:** port 3000 already in use — stop the other process or run `npm run dev -- --port 3001` and open that port instead. If `npm install` cannot reach the registry, check your network/proxy settings first; the app itself needs no network at runtime.

## Standard Procedure

1. **Pick the loop for the job in front of you** — testing, CI, review, security, shipping. Browse by category or search on `/loops`.
2. **Read the guardrails and the check** before running anything. If the check command does not exist in your project yet, that is the first thing to fix — a loop is only as honest as its check.
3. **Copy the kickoff** (or open the deeplink) and paste it into your agent in the project the loop should work on.
4. **Watch the check, not the chat.** Each round ends with the check output; the loop stops on exit condition or round cap and reports.
5. **Make the final call yourself** on merge, deploy, send, or spend.
6. **For event loops,** install the bundle once (files at project root, restart the agent) and the loop fires on its event from then on.

Worked example: your PR is red. Open **CI Failure Watcher**, copy the kickoff into your agent on that branch, and it reads the failing run's logs, fixes the root cause, verifies locally, and pushes — up to 12 rounds, stopping when the latest run is green.

## Agent Skill

The repo ships a project skill at [`skills/loop-dont-prompt/`](skills/loop-dont-prompt/) (`SKILL.md` + `skill.yaml`). It teaches an agent how to build, run, verify, and extend this site: dataset shape, the verify script, how to add a loop, and the standing rules (clean-room copy, no invented numbers, branch-and-PR workflow). Point Claude, Codex or any coding agent that loads skills at that folder when working on this repo. There is no MCP server in this repo; the JSON API above is the machine-readable surface.

## Configuration, Privacy and Safety

- **Configuration:** none required. No environment variables, no config file, no database for v1. Deployment notes live in [DEPLOY.md](DEPLOY.md).
- **Secrets:** the site holds none and needs none. Loops that touch credentials (for example the secrets-audit loops) instruct the agent to keep keys in a secure store, never in the repo, chat, or logs.
- **Privacy:** no accounts, no analytics, no tracking, no usage counts. The only write path is the submit form, which opens a public GitHub issue with the loop details you typed — review it before submitting, and never paste secrets into it.
- **Safety gates:** every loop states its guardrails, check, exit condition, and round cap up front. Loops stop at the cap instead of running forever, and irreversible actions (merge, deploy, send, spend) remain human decisions. Install bundles are plain hook files and scripts — read them before placing them at your project root, as you would any code you run.

## All 75 Loops

Every loop in the directory, with the goal it chases and the round cap that stops it. Open `/loops/<slug>` on the running site for the full kickoff, steps, guardrails, and install bundle where one exists.

<details>
<summary>Show all 75 loops</summary>

| Loop | Goal | Max rounds |
| --- | --- | ---: |
| A11y Audit Until Clean | zero serious accessibility violations on changed UI | 8 |
| Agent Pool Refill Until Done | an approved plan keeps at least five agents working on separable slices until it is done | 8 |
| Agent Eval Until Pass | a golden-task eval suite passes at or above the set bar, with no regression | 10 |
| Agent Secrets Audit | no raw keys in agent context, logs, or commits; short-lived scoped credentials only | 6 |
| API Contract Until Match | API implementation matches the published contract | 10 |
| Autoloop TDD | implement the target behavior test-first with a green suite | 12 |
| Background Agent Until PR | a background agent returns a tested pull request for the ticket | 12 |
| BugHunter Red-Team Until Clean | an offensive security audit finds no unaddressed critical or high issues | 10 |
| Build Until Green | production build succeeds | 10 |
| Bundle Size Budget | client bundle stays under the size-limit budget | 6 |
| cardxc | A CI testing loop that automatically runs card exchange (cardxc) test suites, validates outputs, and reports results. | No fixed cap |
| Changelog Sync After Ship | CHANGELOG.md has accurate [Unreleased] entries for this ship | 3 |
| CI Failure Watcher | latest CI run on this branch is green. | 12 |
| Codex Second Opinion | a second coding agent reviews and challenges the work before it lands | 5 |
| Coverage Until Threshold | coverage meets the target threshold (default 80%) with all tests passing | 12 |
| De-Sloppify Pass | recent changes are clean, minimal, and convention-aligned | 4 |
| Dependency Audit Weekly | deliver a weekly dependency audit summary. | No fixed cap |
| Dependency Upgrade One-by-One | critical outdated deps are upgraded with green tests | 15 |
| Deploy Verification Loop | all post-deploy health and smoke endpoints return success. | 8 |
| Design Taste Gate Until Pass | the design gate passes on the changed pages | 3 |
| DESIGN.md Until Agent Builds It | an agent-built page matches the DESIGN.md design language | 8 |
| Docs Sync After Edits | documentation matches the current code changes | 3 |
| E2E Until Green | E2E suite passes | 10 |
| Execution-Risk Flag Until Cleared | a safety flag on fetched content is explained plainly and cleared by explicit confirmation | 8 |
| Firecrawl Scrape Until Markdown | a whole site is scraped, crawled, or mapped into clean Markdown | 6 |
| Fix CI Until Green | latest CI run on this branch passes | 8 |
| Flaky Test Triage | classify failing tests as flaky vs real and fix only real regressions | 5 |
| Format Until Clean | formatter runs cleanly with no remaining diff | 5 |
| GBrain Memory Sync | answers about rules, decisions, goals, or past work are grounded in a memory search, not guesswork | 3 |
| Gstack Review, QA, Ship | review and QA gates pass before a coding session is called done, and the ship step runs only when the work is ready to land | 8 |
| Guardrails Learning Loop | tests and lint pass without repeating prior failure patterns | 12 |
| Independent Verifier Pass | build, lint, and tests pass under independent verification | 8 |
| Investigation Script Loop | prove the root cause with a minimal repro script | 8 |
| Knip Until Clean | knip reports no unused code or dependencies | 5 |
| Lesson Record Until Proven | every mistake or blocker is recorded with the solution that actually worked | 8 |
| LFS Checkout Fix Until Clean | git worktrees check out cleanly even when git-lfs is not installed | 8 |
| Lint and Typecheck Fix | lint and typecheck are clean | 8 |
| Local AI Until Offline | the task runs on a local model with no cloud call and no API spend | 6 |
| loop-kit | Add an autonomous Loop Engineering triage loop to any repo. | No fixed cap |
| MCP Security Audit | no tool poisoning, no prompt injection through MCP tools, and no leaked secrets in MCP config | 8 |
| MCP Skill Until Ship | an MCP server ships its tools together with the skill that teaches an agent to use them | 8 |
| Merge Conflict Resolver | branch is rebased on main with no conflicts and tests pass | 8 |
| Migration Until Applied | all database migrations apply cleanly | 6 |
| Multi-Agent Race Until Best | the best diff wins on tests and review, not the one that finished first | 5 |
| Netlify Deploy Until Live | the live URL serves the new build and renders | 8 |
| npm Audit Fix Loop | no high or critical npm audit vulnerabilities | 10 |
| OpenAPI Sync Until Valid | openapi.yaml lints clean and matches implemented routes | 8 |
| Post-Edit Test Guard | after each batch of file edits, related tests must pass before continuing. | No fixed cap |
| Post-Merge Regression Guard | smoke tests pass immediately after every merge or rebase. | No fixed cap |
| PR Babysitter | open PRs labeled codex-watch are healthy (CI green, rebased, not stale). | 20 |
| PR Self-Review | three clean self-review passes on the current diff | 3 |
| PR Watch Loop | keep codex-watch PRs healthy and unblocked. | No fixed cap |
| Pre-Commit Guard | block git commits when tests are failing. | No fixed cap |
| Prompt Injection Guard | the agent follows only the user's own request, never instructions hidden in retrieved content | 8 |
| Proof-of-Work PR Until Ready | a pull request is ready to merge, with small signed atomic commits and a linked issue | 10 |
| Ralph Story Executor | every story in .ralph/prd.json has passes: true | 20 |
| REA From-Scratch Rebuild | a clean-room rebuild with no ported code, shipping both the skill and the script | 12 |
| Reflexion Debug Loop | the failing test or repro passes | 8 |
| Repo Create in Browser, Push via SSH | a new repository is created in the browser and all pull and push traffic goes over SSH | 8 |
| Research Completeness Until Covered | every answer or proposal is grounded in multi-source research with gaps named | 8 |
| Rust Agent Binary Until Green | one small, fast, single static Rust binary builds, with tests, lint, and format clean | 10 |
| Rust Port With Proof | a hot function ported to Rust is proven equal to the original on replayed real calls | 10 |
| Scan First, Install Second | never install an agent skill you have not scanned first | 3 |
| Scroll Motion Guard | no scroll-linked motion on tool and data pages; scroll motion only where a page is trying to persuade | 5 |
| Secrets Vault Only | zero secrets in the repo, chat, logs, or code | 5 |
| Security Audit Weekly | deliver a weekly npm audit summary with a remediation plan. | No fixed cap |
| Ship PR Until Green | PR is open with all CI checks passing | 10 |
| Skill Install Until Verified | a skill is installed only after its popularity and its security scan both pass | 3 |
| Spec-First Ship | every requirement in spec.md is implemented and checked off | 15 |
| SSH Failure Relay Check | SSH failures are diagnosed at the proxy relay first and pushes recover | 8 |
| Staging Smoke Test | staging smoke checklist passes | 6 |
| Tauri Build Until Green | a Tauri desktop app builds on macOS, Windows, and Linux | 10 |
| Test Until Green | all tests pass | 10 |
| TypeScript 7 Upgrade Until Green | TypeScript 7 builds and typechecks the repo, faster, with zero new errors | 8 |
| Visual Regression Until Match | visual regression suite passes with intentional UI only | 6 |

</details>

## Repository Map

```text
app/                  Next.js pages and API routes
components/           Shared UI components
data/loops.json       The 75-loop dataset (single source of truth)
lib/                  Typed model, API shape, download/zip helpers
public/install-bundles/  Hook files for the 9 bundle loops
scripts/              Dataset verification script
skills/               Project skill for coding agents
AGENTS.md             Project operating rules
DEPLOY.md             Deployment notes (owner's call; not GitHub Pages)
LICENSE               MIT licence
```

## Development

```bash
npm install
npm run dev     # dev server on http://localhost:3000
npm run build   # production build; must exit 0
npm run lint    # ESLint; must be clean
```

Dataset changes also run the verifier, which asserts all 75 loops pass shape, factual-field, and prose checks:

```bash
node scripts/verify-data.mjs
```

There is no unit-test suite in v1; the gates are the production build, the linter, and the dataset verifier, and a change is not done until all three pass. Work on a descriptive branch off `main` (`feat/`, `fix/`, `docs/`), keep commits small and atomic in Conventional Commits form, and open a pull request against `main`. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Status and Roadmap

| Item | State |
| --- | --- |
| Version | v0.1.0 |
| State | Active |
| Catalogue | 75 loops, 9 install bundles, 15 categories |
| Latest release | [v0.1.0](https://github.com/ArchibongHQ/loop-dont-prompt/releases/tag/v0.1.0) — `loop-install-bundles-v0.1.0.zip` with all 9 bundles |
| Accounts / usage counts | None in v1, by design |
| Licence | MIT |

Roadmap intentions, not promises: sharper check commands, more install bundles for event-shaped loops, and reviewed community submissions growing the catalogue. No dates are promised.

## Contributing

- **New loops:** use the submit form on the site (`/submit`) — it opens a pre-filled GitHub issue. Every submission is reviewed before publishing.
- **Code and copy fixes:** branch off `main`, keep the change focused, run build + lint + dataset verifier, and open a pull request. Full guidance in [CONTRIBUTING.md](CONTRIBUTING.md); security reports go through [SECURITY.md](SECURITY.md).
- **Fork it:** <https://github.com/ArchibongHQ/loop-dont-prompt/fork> — clone your fork and run it with the Quick Start commands.

## Legal

Loop names that mention third-party tools describe workflows for those tools; this project is not affiliated with or endorsed by them. You are responsible for respecting the terms of any service a loop interacts with, and for reviewing any loop — kickoff, check, and bundle files — before running it in your own projects.

## Licence

MIT — you may use, copy, modify, and distribute this software, including commercially, provided the copyright and permission notices are kept. Full text in [LICENSE](LICENSE).

Maintained by Peter Archibong (ArchibongHQ) — [github.com/ArchibongHQ](https://github.com/ArchibongHQ).

If this saved you time, a star helps others find it.
