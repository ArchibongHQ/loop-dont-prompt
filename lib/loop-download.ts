import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Loop } from "@/lib/loops";
import { createZip } from "@/lib/zip";

/**
 * Per-loop download: a zip with a generated README and kickoff file
 * for every loop, plus the loop's install-bundle files when it ships
 * any. Built on demand by the download route — no files are served
 * from dot-directories, so the host's dot-directory serving gap
 * cannot 404 a download. When a bundle file already occupies the
 * generated README's path (`.cursor/loops/<slug>/README.md`), the
 * bundle's README stands and no second README is generated.
 *
 * Zip layout mirrors where the files belong in the user's project:
 * the README and kickoff go under `.cursor/loops/<slug>/`, and
 * install-bundle files go at their install paths (`.cursor/`,
 * `.claude/`, `.ralph/`, `.loops/`). The zip is extracted at the
 * project root.
 */

/** The first path segment of a bundle file maps back to the
 * dot-directory it belongs in inside the user's project. Bundle
 * files are stored on disk without the leading dot (the host does
 * not serve dot-directories); a file already stored with its dot
 * passes through unchanged, so this works whichever layout is on
 * disk. */
const DOT_DIRS: Record<string, string> = {
  cursor: ".cursor",
  claude: ".claude",
  ralph: ".ralph",
  loops: ".loops",
};

/** Where a bundle file belongs in the user's project, from its path
 * relative to the bundle directory. */
export function installPath(served: string): string {
  const [first, ...rest] = served.split("/");
  if (first.startsWith(".")) return served;
  return [DOT_DIRS[first] ?? first, ...rest].join("/");
}

/** Every install-bundle file for this loop, as install paths
 * relative to the project root. Empty when the loop ships none. */
export function bundleInstallPaths(slug: string): string[] {
  const root = join(process.cwd(), "public", "install-bundles", slug);
  if (!existsSync(root)) return [];
  const found: string[] = [];
  const walk = (dir: string, prefix: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(join(dir, entry.name), rel);
      else if (entry.isFile()) found.push(rel);
    }
  };
  walk(root, "");
  return found.sort().map(installPath);
}

/** The loop's install-bundle files with their contents, at their
 * install paths. Empty when the loop ships none. */
function bundleFileContents(slug: string): { path: string; content: Buffer }[] {
  const root = join(process.cwd(), "public", "install-bundles", slug);
  if (!existsSync(root)) return [];
  const found: { served: string; content: Buffer }[] = [];
  const walk = (dir: string, prefix: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(join(dir, entry.name), rel);
      else if (entry.isFile()) {
        found.push({ served: rel, content: readFileSync(join(dir, entry.name)) });
      }
    }
  };
  walk(root, "");
  return found
    .sort((a, b) => (a.served < b.served ? -1 : 1))
    .map((file) => ({ path: installPath(file.served), content: file.content }));
}

/** Fuller trigger label for the README, from the trigger config only. */
function triggerDetailLabel(loop: Loop): string {
  if (loop.trigger_type === "manual") return "Manual — start it by hand";
  if ("interval" in loop.trigger_config)
    return `Interval — every ${loop.trigger_config.interval}`;
  if ("event" in loop.trigger_config) {
    const event = loop.trigger_config.event;
    if (event === "file_edit") return "Event — after a file edit";
    if (event === "git_merge") return "Event — after a merge";
    return `Event — on ${event}`;
  }
  return loop.trigger_type;
}

/** The generated README for a loop, written from the loop record
 * alone — goal, trigger, check, exit, rounds, steps, guardrails. */
export function loopReadme(loop: Loop): string {
  const lines: string[] = [
    `# ${loop.name}`,
    "",
    loop.description,
    "",
    "## Goal",
    "",
    loop.goal,
    "",
    "## How to use it",
    "",
    "Paste the kickoff prompt in `kickoff.md` into your agent. The agent",
    "runs the loop: it works through the steps below, runs the check after",
    "each pass, and stops when the exit condition passes or the round",
    "limit is reached.",
    "",
    "## Loop spec",
    "",
    `- Trigger: ${triggerDetailLabel(loop)}`,
    `- Check: ${loop.check_command ?? loop.check_command_note ?? "See the steps below."}`,
    `- Exit condition: ${loop.exit_condition}`,
    `- Max rounds: ${loop.max_iterations === null ? (loop.max_iterations_note ?? "No fixed cap") : loop.max_iterations}`,
    "",
    "## Steps",
    "",
  ];
  loop.steps.forEach((step, index) => {
    lines.push(`${index + 1}. **${step.name}**`);
    lines.push("");
    lines.push(`   ${step.prompt}`);
    if (step.shell_check) lines.push(`   check: \`${step.shell_check}\``);
    lines.push("");
  });
  if (loop.guardrails.length > 0) {
    lines.push("## Guardrails", "");
    for (const rule of loop.guardrails) lines.push(`- ${rule}`);
    lines.push("");
  }
  lines.push("## Kickoff prompt", "", loop.kickoff_prompt, "");
  return lines.join("\n");
}

/** Every file the per-loop download zip holds, in zip order: the
 * loop's install-bundle files at their install paths, then the
 * generated kickoff, then the generated README — the generated
 * README is skipped when a bundle file already occupies
 * `.cursor/loops/<slug>/README.md`, so no path appears twice in
 * the zip (the bundle's own README is the README for that loop).
 * One list, shared by the zip builder and the API's installBundle,
 * so the API never lists a file the zip does not hold. */
export function loopZipFiles(loop: Loop): { path: string; content: Buffer }[] {
  const bundle = bundleFileContents(loop.slug);
  const taken = new Set(bundle.map((file) => file.path));
  const kickoffPath = `.cursor/loops/${loop.slug}/kickoff.md`;
  const readmePath = `.cursor/loops/${loop.slug}/README.md`;
  const files = [...bundle];
  if (!taken.has(kickoffPath)) {
    files.push({
      path: kickoffPath,
      content: Buffer.from(loop.kickoff_prompt, "utf-8"),
    });
  }
  if (!taken.has(readmePath)) {
    files.push({
      path: readmePath,
      content: Buffer.from(loopReadme(loop), "utf-8"),
    });
  }
  return files;
}

/** Build the per-loop download zip: README + kickoff under
 * `.cursor/loops/<slug>/`, plus the loop's install-bundle files at
 * their install paths when it ships any. */
export function buildLoopZip(loop: Loop): Buffer {
  return createZip(loopZipFiles(loop));
}
