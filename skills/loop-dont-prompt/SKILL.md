# Loop, Don't Prompt

## What this site is

- Build, run, verify and extend a public directory of 42 agent loops, reusable goal-driven workflows that run a check command until an exit condition passes instead of re-prompting.

- The site is Next.js 16 App Router with React 19 and Tailwind CSS 4, written in TypeScript on Node 24.

- The single source of truth is `data/loops.json`, typed by the `Loop` interface in `lib/loops.ts` and read through `getAllLoops` and `getLoopBySlug` in that file.

- The API route `app/api/loops/published/route.ts` returns the same dataset the pages render, so pages and API never drift apart.

- Pages live under `app/`: the home page, `app/loops/page.tsx` for browse with search and filter, `app/loops/[slug]/page.tsx` for loop detail, plus `about`, `submit`, `install`, `privacy` and `terms`.

- Nine loops ship install bundles under `public/install-bundles/<slug>`, counted per loop by `install_bundle_files` in the data.

- The site needs no database, no accounts and no env vars for v1.

## Run and verify

- Install dependencies once after cloning with `npm install`.

- Start the dev server with `npm run dev`.

- Build with `npm run build` and lint with `npm run lint`. Both must exit 0 before a change is done.

- Check the dataset with `node scripts/verify-data.mjs`. It exits 0 only when all 42 loops pass the shape, factual-field, rewritten-prose and forbidden-name assertions, and it lists install-bundle coverage per loop.

- The verify script compares the dataset against the private source dataset by default, so pass an explicit source path when the dataset lives elsewhere.

- On this VM, public fetches need the proxy relay set before npm commands. Export `https_proxy` and `http_proxy` to `http://127.0.0.1:18080`, with the same values in uppercase.

- Confirm all 42 slugs resolve by running the build and checking the detail route for each slug, or by running the verify script, which asserts 42 unique slugs.

## Add a loop

- Add one object to the JSON array in `data/loops.json`, matching the `Loop` interface in `lib/loops.ts`.

- Set `slug`, `name`, `goal`, `description`, `category`, `trigger_type`, `trigger_config`, `kickoff_prompt`, `check_command`, `exit_condition`, `exit_condition_type`, `exit_check_command`, `max_iterations`, `first_step`, `steps`, `guardrails`, `examples`, `tags`, `compatible_agents` and `install_bundle_files`.

- Leave `check_command` null only with a `check_command_note`, and `max_iterations` null only with a `max_iterations_note`. The verify script enforces both.

- Keep factual fields exact: slug, name, goal, check command, exit condition, exit type, trigger, category, tags, compatible agents, bundle count, max iterations, step names and shell checks.

- Write every prose field in the owner's own words: description, kickoff prompt, first step, step prompts, guardrails and example summaries. The verify script fails any prose field that matches the source verbatim.

- Start copy counts and metrics at zero and never invent a number.

- Run `node scripts/verify-data.mjs` after the edit and fix every failure it reports.

- Browse and detail pages regenerate from the data with no page edits needed. A loop with install bundles needs its files under `public/install-bundles/<slug>` and the matching `install_bundle_files` count. Bundle files must live under non-dot directories: the host does not serve dot-directories, so a file stored under `.cursor/` returns 404 live. Store it as `cursor/` and the detail page shows the dotted install path. The verify script fails any bundle file under a dot-directory.

## Design routing

- Start every design task by looking up highly rated related designs on Dribbble, Behance, Awwwards and Mobbin, and record what transfers. Never design from memory alone.

- Treat the home page as Persuade. Follow the minimal brief only: build from the task brief, hero only when earned, one offer, one action, literal hex colours, all text at least 4.5 to 1 against its background, no horizontal overflow at 320px or 390px, and no motion unless gated by `prefers-reduced-motion`. Load the Smooth-Scroll Operator skill for scroll-driven treatment on the home page.

- Treat Browse, loop detail and the static pages as Read. Load the Design Taste skill and follow it.

- Never put scroll-linked animation inside tables or ops screens.

- Follow the verification steps in the skill you loaded, and measure the result before calling the design done.

## Standing rules

- Build clean-room. Write from the behaviour spec and the dataset only, and never open the source site's implementation.

- Never write the assistant's name or the source site author's name anywhere in the tree, in docs, code, comments, fixtures, help text or commit messages. Run a case-insensitive grep for both banned names, excluding `.git`, `node_modules` and `.next`, before reporting, and confirm both return no matches. The banned names are the ones named in the strict guidelines of the project `AGENTS.md`, and the skill file itself must not spell them out, or the grep trips on the skill.

- Never name the owner except as Peter Archibong (ArchibongHQ) in the owner spots: LICENSE, README maintainer line, documents' Owner fields and the repo personalisation rule.

- Never reference another project in this repo.

- Never commit directly to `main`. Work on a descriptive branch, make small atomic Conventional Commits, and open a PR against `main`. Merging is the owner's call.

- GitHub holds code only. Never add a deploy workflow or Pages config. Deployment is a later phase, on Vercel or a Space, not GitHub.

- Run every coding task as a named loop from `~/workspace/templates/loops-catalogue.md`, with its goal, check command, max iterations and exit condition. Act, run the check, read the output and repeat until the exit condition passes or the max is reached. Never weaken a check to pass it.

## Available connectors

- [GitHub](/opt/hatch/connectors/github/CONNECTOR.md) for issues and pull requests, including the pre-filled issue the Submit page builds.

- Use `muse.connector_search` to find other connectors and `muse.skill_search` to find related skills.

- If nothing here fits, look on the web for a maintained API or MCP server and set it up with [Custom Connectors and MCPs](/opt/muse/skills/custom-connector-setup/SKILL.md), or build a custom connector.

## Websites

- [Dribbble](https://dribbble.com/) for highly rated related designs to study before a design task. Carry the design direction into the build and verify the result against it.

- [Behance](https://www.behance.net/) for highly rated related designs to study before a design task. Carry the design direction into the build and verify the result against it.

- [Awwwards](https://www.awwwards.com/) for highly rated related designs to study before a design task. Carry the design direction into the build and verify the result against it.

- [Mobbin](https://mobbin.com/) for highly rated related designs to study before a design task. Carry the design direction into the build and verify the result against it.

## Alternatives for better results

- When a loop has no single shell check, record the check as null with a `check_command_note` naming the manual check, instead of inventing a command that does not exist.

- When a loop has no fixed round cap, record `max_iterations` as null with a `max_iterations_note`, instead of inventing a cap.
