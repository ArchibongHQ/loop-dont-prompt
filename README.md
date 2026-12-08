# loop-dont-prompt

**Stop prompting. Start looping.**

A directory of self-running workflows for coding agents. Each loop packs a goal, a check command, and an exit condition into a single kickoff prompt: hand it to your agent and it keeps working — running the check, reading the result, and trying again — until the job is actually finished. No re-typing the same instruction five times. No babysitting the chat window.

Browse the loops at `/loops` on the running site, or run the site yourself — see [Run it locally](#run-it-locally).

## A prompt asks once. A loop finishes the job.

### A prompt

A prompt is a single instruction. You write it, the agent runs it once, and you read the result. When the tests still fail or the build still breaks, you write another prompt — and another — starting from the top each time. Everything the agent learned from the last failure lives in your head, not in the instruction.

### A loop

A loop turns the re-prompting into the agent's job. One kickoff carries the goal, the command that proves the goal is met, and the condition that ends the run. After every pass the agent runs the check and reads what it says: a failure becomes the next pass's instructions, and the loop only stops when the check passes or the round cap is reached. Between passes, feedback gates decide what happens next — the check output, the loop's guardrails, and the exit condition. You prompt once; the loop does the asking from there.

| | A prompt | A loop |
| --- | --- | --- |
| You write | One instruction | One kickoff: goal, check, exit condition |
| The agent does | One pass | Pass after pass, until the check passes |
| When it fails | You write a new prompt | The check output becomes the next pass |
| When it stops | When you give up | When the exit condition passes, or the round cap is reached |

## Trending loop: Ship PR Until Green

The loop people reach for first. It takes a change from a branch all the way to a mergeable pull request: build it, test it on your machine, push it, open the PR, and keep fixing whatever CI flags until every check is green.

- **Goal:** PR is open with all CI checks passing
- **Max rounds:** 10
- **Between rounds, run:** `gh pr checks`
- **Exit when:** all PR checks are success
- **First step:** build the change on a branch, test it locally, push, and open the pull request — then work through the CI failures one by one until the run is green.

To start it, copy its kickoff prompt from the loop page at `/loops/ship-pr-until-green` and paste it into your agent. The kickoff carries the goal, the check, and the exit condition, so the agent knows when it is done without you telling it again.

## Featured loops

Each of these ships with a copy-paste kickoff: open the loop page, copy the prompt, paste it into your agent. The kickoff always includes the goal, the check command, and the exit condition.

### Pre-Commit Guard

Stops a commit from landing while the tests are red. It fires on the commit event, so there is nothing to paste — install its hook files at your project root and it runs before every commit.

- **Goal:** block git commits when tests are failing.
- **Between rounds, run:** `npm test`
- **Exit when:** tests exit 0 before each commit.
- **Rounds:** no fixed cap — it fires on every commit.
- **Install bundle:** yes, hook files included.

### Independent Verifier Pass

A second pair of eyes on your own work. The agent re-runs the build, the linter, and the tests as a verifier and trusts only what the commands print — never an earlier claim that things pass.

- **Goal:** build, lint, and tests pass under independent verification
- **Max rounds:** 8
- **Between rounds, run:** `npm run build && npm run lint && npm test`
- **Exit when:** all verifier commands exit 0
- **First step:** run the build, the linter, and the tests as a verifier, and believe the command output, not the last thing anyone said.

### Post-Edit Test Guard

Keeps a batch of edits honest. After you change files, it runs only the tests related to those files, and you do not move on to the next change until they pass.

- **Goal:** after each batch of file edits, related tests must pass before continuing.
- **Between rounds, run:** `npm test -- --findRelatedTests <edited files>`
- **Exit when:** related tests exit 0.
- **Rounds:** no fixed cap — it fires after every batch of edits.
- **Install bundle:** yes, hook files included.

### Deploy Verification Loop

Checks a deploy the way a user would: hit the health and smoke endpoints, and if any of them fail, go read the deploy logs and fix or escalate.

- **Goal:** all post-deploy health and smoke endpoints return success.
- **Max rounds:** 8
- **Between rounds, run:** `curl -fsS <your-health-url>`
- **Exit when:** every configured endpoint succeeds.
- **First step:** call the health and smoke URLs; a failure means inspecting the deploy logs and fixing the cause or escalating it.

### CI Failure Watcher

Watches the latest CI run on your branch. When it goes red, the loop reads the logs, fixes the root cause, verifies the fix locally, and pushes again.

- **Goal:** latest CI run on this branch is green.
- **Max rounds:** 12
- **Between rounds, run:** `gh run list --branch $(git branch --show-current) --limit 1`
- **Exit when:** latest run conclusion is success.
- **First step:** look at the CI status; on a failure, read the logs, fix the root cause, verify it on your machine, and push if needed.

## Install bundles: loops that run themselves

Nine of the 68 loops ship install bundles — hook configuration files plus scripts you drop at your project root so the loop runs when its event fires, with no prompt to paste at all. A commit hook fires on every commit, an edit hook after every batch of edits, a merge hook after every merge.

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

Download a bundle from the loop's detail page, place the files at your project root where your agent reads its hooks, and restart the agent so it picks them up. From then on the loop runs on its own, every time its event fires.

## Works with your agent

A loop is plain text — a goal, a check, and an exit condition — so it runs the same way in any agent that takes a prompt and runs shell commands:

- Claude Code
- Cursor
- Codex
- Gemini CLI
- OpenCode

Each loop page also offers agent deeplinks that open the kickoff straight in your agent, so you can skip the copy-paste step entirely.

## How it works

1. **Browse.** Find a loop for the job in front of you: testing, building, linting, or shipping a pull request.
2. **Copy the kickoff — or use a deeplink.** The kickoff prompt carries the goal, the check, and the exit condition in one paste; a deeplink opens it directly in your agent instead.
3. **Paste it into your agent.** The agent starts the first pass and keeps going from there. You watch the check, not the chat.
4. **Install the files for hook loops.** Some loops run on an event — a commit, an edit, a merge — instead of by hand. Install their bundle files at your project root and restart your agent so it picks them up.

## All 68 loops

Every loop in the directory, with the goal it chases and the round cap that stops it. Open any loop's detail page at `/loops/<slug>` on the running site for its full kickoff prompt, steps, guardrails, and install bundle where one exists.

| Loop | Goal | Max rounds |
| --- | --- | ---: |
| A11y Audit Until Clean | zero serious accessibility violations on changed UI | 8 |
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
| Rust Agent Binary Until Green | one small, fast, single static Rust binary builds, with tests, lint, and format clean | 10 |
| Rust Port With Proof | a hot function ported to Rust is proven equal to the original on replayed real calls | 10 |
| Scan First, Install Second | never install an agent skill you have not scanned first | 3 |
| Scroll Motion Guard | no scroll-linked motion on tool and data pages; scroll motion only where a page is trying to persuade | 5 |
| Secrets Vault Only | zero secrets in the repo, chat, logs, or code | 5 |
| Security Audit Weekly | deliver a weekly npm audit summary with a remediation plan. | No fixed cap |
| Ship PR Until Green | PR is open with all CI checks passing | 10 |
| Skill Install Until Verified | a skill is installed only after its popularity and its security scan both pass | 3 |
| Spec-First Ship | every requirement in spec.md is implemented and checked off | 15 |
| Staging Smoke Test | staging smoke checklist passes | 6 |
| Tauri Build Until Green | a Tauri desktop app builds on macOS, Windows, and Linux | 10 |
| Test Until Green | all tests pass | 10 |
| TypeScript 7 Upgrade Until Green | TypeScript 7 builds and typechecks the repo, faster, with zero new errors | 8 |
| Visual Regression Until Match | visual regression suite passes with intentional UI only | 6 |

## Run it locally

This site is a Next.js app. No accounts, no environment variables, and no database are needed to run it.

```bash
git clone https://github.com/ArchibongHQ/loop-dont-prompt.git
cd loop-dont-prompt
npm install
npm run dev
```

The site runs at <http://localhost:3000>. Other commands:

```bash
npm run build   # production build
npm start       # serve the production build
npm run lint    # lint the codebase
```

All 68 loops live in `data/loops.json`, served by the pages and by the API route at `/api/loops/published` — one source of truth, no duplication. Install bundles live under `public/install-bundles/`.

The API returns each loop with reference-compatible camelCase fields (`title`, `kickoffPrompt`, `triggerType`, `exitCondition`, `installBundle`, `featured`, `version`) alongside the stored snake_case keys, so existing consumers keep working. `installBundle` is present for every loop, with a per-loop zip download at `/api/loops/<slug>/download` (README + kickoff, plus install files when the loop ships any). A versioned alias lives at `/api/v1/loops/published`, and the whole dataset exports as Markdown or CSV at `/api/loops/export?format=md|csv`. No usage counts are returned — none are tracked, and none are invented.

## Fork this repo

This site is open source. Fork it, run it locally, and make it yours.

1. **Fork** the repo on GitHub: <https://github.com/ArchibongHQ/loop-dont-prompt/fork>
2. **Clone your fork** and run it with the commands above.
3. **Work on a branch off `main`**, keep commits small and atomic, and open a pull request against `main` when you are ready to send changes back.

## Contributing

- **New loops:** use the Submit form on the site (`/submit`) — it opens a pre-filled GitHub issue with the loop details. Every submission is reviewed before it is published; nothing goes live unreviewed.
- **Code and copy fixes:** branch off `main`, keep the change focused, and open a pull request.
- **No accounts in v1:** browsing, copying kickoffs, and submitting a loop all work without signing in. Accounts are a later phase, not this one.

Usage counts are not shown in v1: the directory starts with no copy counts rather than invented ones.

## Maintainer

Peter Archibong ([ArchibongHQ](https://github.com/ArchibongHQ))

## Licence

MIT — see [LICENSE](LICENSE).
