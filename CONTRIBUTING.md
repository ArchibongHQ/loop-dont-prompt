# Contributing

Thanks for helping improve Loop, Don't Prompt.

## Suggest a loop

Use the submit form on the site (`/submit`) — it opens a pre-filled GitHub issue with the loop details. A good loop has a goal, a check command that proves the goal, an exit condition, a round cap, and guardrails. Every submission is reviewed before it is published; nothing goes live unreviewed.

## Fix code or copy

1. Fork the repo and branch off `main` (`feat/`, `fix/`, `docs/`).
2. Keep the change focused and commits small and atomic, in Conventional Commits form.
3. Run the gates before opening the pull request:

   ```bash
   npm install
   npm run build
   npm run lint
   node scripts/verify-data.mjs   # required for dataset changes
   ```

4. Open a pull request against `main` with a brief summary of what changed and why.

## Rules that keep the catalogue honest

- No invented numbers: no usage counts, ratings, or outcomes without a record behind them.
- Descriptive prose is written in your own words; factual fields (goal, check, exit condition) stay exact.
- A loop must state what it will never do without human approval where it merges, deploys, sends, or spends.
- Never put a credential, token, or personal data in an issue, pull request, fixture, or example. Use placeholders.

Maintained by Peter Archibong (ArchibongHQ).
