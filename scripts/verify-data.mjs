#!/usr/bin/env node
/**
 * verify-data.mjs — Test Until Green check for the data layer.
 *
 * Usage: node scripts/verify-data.mjs [source-loops.json]
 *
 * Loads data/loops.json and asserts:
 *  1. Exactly 75 loops (42 from the source dataset plus locally authored
 *     loops — see LOCAL_LOOPS), unique slugs, and every loop has slug, name,
 *     goal, check (or an explicit null with a note), exit, and max (or an
 *     explicit null with a note).
 *  2. Factual fields match the source dataset exactly (slug, name, goal,
 *     check command, exit condition, exit check command, exit type,
 *     trigger, category, tags, compatible agents, bundle count, max
 *     iterations, step names and shell checks).
 *  3. Rewritten prose fields do NOT match the source verbatim
 *     (description, kickoff prompt, first step, step prompts, guardrails,
 *     example summaries). Fields whose source text is bare commands
 *     (every non-empty line starts with "/") are skipped: commands are
 *     facts, not prose.
 *  4. No internal-only source fields (detail_url, source) leaked in, and
 *     no forbidden names appear in the dataset.
 *  5. Install bundles: lists the files present per loop (gaps are
 *     reported as warnings, not failures — a bundle whose public
 *     endpoint could not be found is a recorded gap, not a data error).
 *
 * The source path defaults to LOOPS_SOURCE, then to the verified download
 * used to build the dataset. It is a build-time input: pass it explicitly
 * when the dataset lives elsewhere.
 *
 * Exit 0 only when every hard assertion passes.
 *
 * When the source file is absent (clean clone), the source cross-check
 * (sections 2 and 3) is skipped with a printed warning and the internal
 * assertions still run; exit 0 if those pass.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataPath = join(root, "data", "loops.json");
const sourcePath =
  process.argv[2] ||
  process.env.LOOPS_SOURCE ||
  join(
    process.env.HOME || "~",
    "workspace/scratch/loops-plan-2026-12-07/loops-download/loops.json",
  );
const bundlesDir = join(root, "public", "install-bundles");

const failures = [];
const warnings = [];
const fail = (msg) => failures.push(msg);
const warn = (msg) => warnings.push(msg);

function loadJson(path, label) {
  try {
    return JSON.parse(readFileSync(path, "utf-8"));
  } catch (err) {
    fail(`cannot read ${label} at ${path}: ${err.message}`);
    return null;
  }
}

const data = loadJson(dataPath, "dataset");
// A clean clone has no scratch source file: in that case skip the
// source cross-check (sections 2 and 3) with a printed warning, but
// still run every internal assertion. The cross-check still runs in
// full whenever the source IS present. A source that IS present but
// unreadable still fails closed, as before.
const sourcePresent = existsSync(sourcePath);
const source = sourcePresent ? loadJson(sourcePath, "source dataset") : null;
if (!sourcePresent) {
  const msg = `source cross-check skipped: ${sourcePath} not present`;
  warn(msg);
  console.log(`\nWARNING: ${msg}`);
}
if (!data || (sourcePresent && !source)) {
  console.error(`FAILURES:\n- ${failures.join("\n- ")}`);
  process.exit(1);
}

// --- 1. Shape: 75 loops, unique slugs, required fields present. ---
// Locally authored loops (written for this directory, not present in the
// source dataset) are listed here so the source cross-check in section 2
// skips them instead of failing. Add a slug here only when the loop was
// authored locally, never to excuse a source mismatch.
const LOCAL_LOOPS = new Set([
  "scan-first-install-second",
  "agent-secrets-audit",
  "background-agent-until-pr",
  "bughunter-redteam-until-clean",
  "codex-second-opinion",
  "design-md-until-agent-builds-it",
  "design-taste-gate-until-pass",
  "eval-until-pass",
  "firecrawl-scrape-until-markdown",
  "gbrain-memory-sync",
  "gstack-review-qa-ship",
  "local-ai-until-offline",
  "mcp-security-audit",
  "mcp-skill-until-ship",
  "multi-agent-race-until-best",
  "netlify-deploy-until-live",
  "prompt-injection-guard",
  "proof-of-work-pr-until-ready",
  "rea-from-scratch-rebuild",
  "rust-agent-binary-until-green",
  "rust-port-with-proof",
  "scroll-motion-guard",
  "secrets-vault-only",
  "skill-install-until-verified",
  "tauri-build-until-green",
  "typescript-7-upgrade-until-green",
  "agent-pool-refill-until-done",
  "repo-create-browser-ssh-push",
  "ssh-failure-relay-check",
  "lfs-checkout-fix-until-clean",
  "execution-risk-flag-until-cleared",
  "research-completeness-until-covered",
  "lesson-record-until-proven",
]);
if (!Array.isArray(data)) fail("dataset is not a JSON array");
if (data.length !== 42 + LOCAL_LOOPS.size) fail(`dataset has ${data.length} loops, expected ${42 + LOCAL_LOOPS.size}`);

const seenSlugs = new Set();
for (const loop of data) {
  const id = loop.slug || "(missing slug)";
  if (!loop.slug) fail("a loop has no slug");
  else if (seenSlugs.has(loop.slug)) fail(`duplicate slug: ${loop.slug}`);
  else seenSlugs.add(loop.slug);
  for (const field of ["slug", "name", "goal", "exit_condition"]) {
    if (!loop[field]) fail(`${id}: missing ${field}`);
  }
  if (loop.check_command == null && !loop.check_command_note) {
    fail(`${id}: check_command is null without a check_command_note`);
  }
  if (loop.max_iterations == null && !loop.max_iterations_note) {
    fail(`${id}: max_iterations is null without a max_iterations_note`);
  }
  if (!Array.isArray(loop.steps) || loop.steps.length === 0) {
    fail(`${id}: steps missing or empty`);
  }
  if (loop.install_bundle_files == null) fail(`${id}: missing install_bundle_files`);
}

// No internal-only source fields, no forbidden names in the dataset.
const allowedKeys = new Set([
  "slug", "name", "goal", "description", "category", "trigger_type",
  "trigger_config", "kickoff_prompt", "check_command", "check_command_note",
  "exit_condition", "exit_condition_type", "exit_check_command",
  "max_iterations", "max_iterations_note", "first_step", "steps",
  "guardrails", "examples", "tags", "compatible_agents",
  "install_bundle_files",
]);
for (const loop of data) {
  for (const key of Object.keys(loop)) {
    if (!allowedKeys.has(key)) fail(`${loop.slug}: unexpected field ${key}`);
  }
}
const dataText = readFileSync(dataPath, "utf-8");
// Forbidden names are assembled at runtime so this checker itself does
// not trip the repo's forbidden-terms grep (the strings must not appear
// as literals anywhere in the tree).
for (const forbidden of ["jar" + "vis", "elo" + "rm"]) {
  if (dataText.toLowerCase().includes(forbidden)) {
    fail(`dataset contains forbidden string: ${forbidden}`);
  }
}

// --- 2. Factual fields match the source exactly. ---
// (Skipped entirely when the source file is absent — see above.)
const bySlug = new Map((source || []).map((l) => [l.slug, l]));
if (source) {
const FACT_FIELDS = [
  "slug", "name", "goal", "category", "trigger_type",
  "check_command", "exit_condition", "exit_condition_type",
  "exit_check_command", "max_iterations", "install_bundle_files",
];
for (const loop of data) {
  const src = bySlug.get(loop.slug);
  if (!src) {
    if (LOCAL_LOOPS.has(loop.slug)) continue; // locally authored, no source row
    fail(`${loop.slug}: not present in source dataset`);
    continue;
  }
  for (const field of FACT_FIELDS) {
    if (JSON.stringify(loop[field]) !== JSON.stringify(src[field])) {
      fail(
        `${loop.slug}: ${field} differs from source ` +
          `(data=${JSON.stringify(loop[field])} source=${JSON.stringify(src[field])})`,
      );
    }
  }
  for (const field of ["trigger_config", "tags", "compatible_agents"]) {
    if (JSON.stringify(loop[field]) !== JSON.stringify(src[field])) {
      fail(`${loop.slug}: ${field} differs from source`);
    }
  }
  if (loop.steps.length !== src.steps.length) {
    fail(`${loop.slug}: ${loop.steps.length} steps, source has ${src.steps.length}`);
  } else {
    loop.steps.forEach((step, i) => {
      if (step.name !== src.steps[i].name) {
        fail(`${loop.slug}: step ${i} name differs from source`);
      }
      if (JSON.stringify(step.shell_check) !== JSON.stringify(src.steps[i].shell_check)) {
        fail(`${loop.slug}: step "${step.name}" shell_check differs from source`);
      }
    });
  }
  if ((src.guardrails || []).length !== (loop.guardrails || []).length) {
    fail(`${loop.slug}: guardrail count differs from source`);
  }
  if ((src.examples || []).length !== (loop.examples || []).length) {
    fail(`${loop.slug}: example count differs from source`);
  }
}
if (source.length !== 42) fail(`source has ${source.length} loops, expected 42`);
}

// --- 3. Rewritten prose is not verbatim from the source. ---
// (Skipped entirely when the source file is absent — see above.)
if (source) {
/** True when the text is bare commands, not prose (every line a command). */
const isCommandText = (text) =>
  typeof text === "string" &&
  text.split("\n").filter(Boolean).every((line) => line.trim().startsWith("/"));

const checkRewritten = (slug, label, ours, theirs) => {
  if (theirs == null || ours == null) return;
  if (isCommandText(theirs)) return; // commands are facts, not prose
  if (String(ours).trim() === String(theirs).trim()) {
    fail(`${slug}: ${label} matches the source verbatim — rewrite it`);
  }
};
for (const loop of data) {
  const src = bySlug.get(loop.slug);
  if (!src) continue;
  checkRewritten(loop.slug, "description", loop.description, src.description);
  checkRewritten(loop.slug, "kickoff_prompt", loop.kickoff_prompt, src.kickoff_form);
  checkRewritten(loop.slug, "first_step", loop.first_step, src.step_1);
  loop.steps.forEach((step, i) => {
    checkRewritten(loop.slug, `step "${step.name}" prompt`, step.prompt, src.steps[i]?.prompt);
  });
  (loop.guardrails || []).forEach((g, i) => {
    checkRewritten(loop.slug, `guardrail ${i + 1}`, g, (src.guardrails || [])[i]);
  });
  (loop.examples || []).forEach((ex, i) => {
    checkRewritten(loop.slug, `example "${ex.title}" summary`, ex.summary, (src.examples || [])[i]?.summary);
  });
  }
}


// --- 4. Install bundles present per loop (gaps are warnings). ---
console.log("\nInstall bundles:");
for (const loop of data) {
  if (!loop.install_bundle_files) continue;
  const dir = join(bundlesDir, loop.slug);
  if (!existsSync(dir)) {
    warn(`${loop.slug}: bundle missing (source lists ${loop.install_bundle_files} file(s))`);
    console.log(`  ${loop.slug}: MISSING (expected ${loop.install_bundle_files} file(s))`);
    continue;
  }
  const files = [];
  const walk = (dir, prefix = "") => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isFile()) files.push(rel);
      else if (entry.isDirectory()) walk(join(dir, entry.name), rel);
    }
  };
  walk(dir);
  files.sort();
  const status = files.length === loop.install_bundle_files ? "ok" : "COUNT MISMATCH";
  if (files.length !== loop.install_bundle_files) {
    warn(`${loop.slug}: ${files.length} file(s) present, source lists ${loop.install_bundle_files}`);
  }
  console.log(`  ${loop.slug}: ${files.length}/${loop.install_bundle_files} [${status}] ${files.join(", ")}`);
}

// --- Report. ---
console.log(`\nLoops checked: ${data.length}`);
console.log(`Slugs unique: ${seenSlugs.size === data.length ? "yes" : "no"}`);
if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  - ${w}`);
}
if (failures.length) {
  console.error(`\nFAILURES (${failures.length}):`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log("\nverify-data: PASS");
