import { FEATURED_SLUGS, type Loop } from "@/lib/loops";
import { loopZipFiles } from "@/lib/loop-download";

/**
 * The published-loop API shape.
 *
 * The stored dataset uses snake_case keys (`kickoff_prompt`,
 * `trigger_type`, …) and carries no `installBundle`. A client
 * written against the reference API's camelCase shape could not
 * parse that, so the route returns both: the reference-compatible
 * camelCase fields, plus the stored snake_case keys alongside so
 * existing consumers keep working. Step objects are camelCase
 * (`shellCheck`); the scalar stored keys are the exception, not the
 * rule, and are marked as kept for compatibility below.
 *
 * `installBundle` is present for every loop: a download URL for the
 * per-loop zip (README + kickoff, plus the install files when the
 * loop ships any) and the file paths the zip installs, at their
 * install paths (`.cursor/loops/<slug>/…`, `.cursor/…`, `.claude/…`,
 * `.ralph/…`, `.loops/…`). The file contents are served by the
 * download endpoint, not inlined here.
 *
 * `version` is the per-loop revision (B2.2 tagged revisions): 1 for
 * every loop today, incremented when a loop's kickoff prompt or
 * steps change, so a client can tell a loop it copied last month
 * from the current one. There is no per-loop changelog in the
 * dataset, so the version field is the revision marker.
 *
 * Deliberately omitted — no real values exist, and none are
 * invented: `copies`, `views`, `installs` (no usage tracking),
 * `createdAt` (no creation dates in the dataset), `author`,
 * `authorSlug`, `authorOfficial`, `source`, `bestForAgents` (the
 * dataset carries no per-loop author or best-for data).
 */

/** The install-bundle descriptor for one loop. */
export function installBundleFor(loop: Loop): {
  downloadUrl: string;
  files: { path: string }[];
} {
  const paths = loopZipFiles(loop).map((file) => file.path);
  return {
    downloadUrl: `/api/loops/${loop.slug}/download`,
    files: paths.map((path) => ({ path })),
  };
}

/** One loop in the published API shape. */
export function toPublishedLoop(loop: Loop) {
  return {
    // Reference-compatible camelCase fields.
    id: loop.slug,
    title: loop.name,
    description: loop.description,
    category: loop.category,
    triggerType: loop.trigger_type,
    triggerConfig: loop.trigger_config,
    steps: loop.steps.map((step) => ({
      name: step.name,
      prompt: step.prompt,
      shellCheck: step.shell_check,
    })),
    exitCondition: {
      type: loop.exit_condition_type,
      command: loop.exit_check_command,
      maxIterations: loop.max_iterations,
      description: loop.exit_condition,
    },
    kickoffPrompt: loop.kickoff_prompt,
    installBundle: installBundleFor(loop),
    compatibleAgents: loop.compatible_agents,
    tags: loop.tags,
    featured: FEATURED_SLUGS.includes(loop.slug),
    isPublished: true,
    version: 1,
    // Stored snake_case keys, kept so existing consumers keep working.
    slug: loop.slug,
    name: loop.name,
    goal: loop.goal,
    trigger_type: loop.trigger_type,
    trigger_config: loop.trigger_config,
    kickoff_prompt: loop.kickoff_prompt,
    check_command: loop.check_command,
    check_command_note: loop.check_command_note,
    exit_condition: loop.exit_condition,
    exit_condition_type: loop.exit_condition_type,
    exit_check_command: loop.exit_check_command,
    max_iterations: loop.max_iterations,
    max_iterations_note: loop.max_iterations_note,
    first_step: loop.first_step,
    guardrails: loop.guardrails,
    examples: loop.examples,
    compatible_agents: loop.compatible_agents,
    install_bundle_files: loop.install_bundle_files,
  };
}

/** Escape one CSV cell: quote when it holds a comma, quote, or newline. */
function csvCell(value: string): string {
  if (/[",\n]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

/** The whole dataset as one Markdown table (B2.3 multi-format export). */
export function loopsAsMarkdown(loops: Loop[]): string {
  const lines = [
    "# Loops",
    "",
    "| Loop | Goal | Category | Trigger | Check | Exit | Max rounds | Download |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
  ];
  for (const loop of loops) {
    const max =
      loop.max_iterations === null
        ? (loop.max_iterations_note ?? "No fixed cap")
        : String(loop.max_iterations);
    const cells = [
      loop.name,
      loop.goal,
      loop.category,
      loop.trigger_type,
      loop.check_command ?? loop.check_command_note ?? "",
      loop.exit_condition,
      max,
      `/api/loops/${loop.slug}/download`,
    ].map((cell) => cell.replace(/\|/g, "\\|").replace(/\n/g, " "));
    lines.push(`| ${cells.join(" | ")} |`);
  }
  return lines.join("\n") + "\n";
}

/** The whole dataset as CSV (B2.3 multi-format export). */
export function loopsAsCsv(loops: Loop[]): string {
  const header = [
    "slug",
    "name",
    "goal",
    "category",
    "trigger_type",
    "check_command",
    "exit_condition",
    "max_iterations",
    "tags",
    "compatible_agents",
    "download_url",
  ];
  const lines = [header.join(",")];
  for (const loop of loops) {
    lines.push(
      [
        loop.slug,
        loop.name,
        loop.goal,
        loop.category,
        loop.trigger_type,
        loop.check_command ?? loop.check_command_note ?? "",
        loop.exit_condition,
        loop.max_iterations === null
          ? (loop.max_iterations_note ?? "")
          : String(loop.max_iterations),
        loop.tags.join("; "),
        loop.compatible_agents.join("; "),
        `/api/loops/${loop.slug}/download`,
      ]
        .map(csvCell)
        .join(","),
    );
  }
  return lines.join("\n") + "\n";
}
