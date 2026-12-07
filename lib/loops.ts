import { readFileSync } from "node:fs";
import { join } from "node:path";

/** How a loop starts: by hand, on a timer, or on an event. */
export type TriggerType = "manual" | "interval" | "event";

/** Trigger configuration. Exactly one key is set per loop. */
export type TriggerConfig =
  { type: "manual" } | { interval: string } | { event: string };

/** What has to be true for the loop to stop. */
export type ExitConditionType =
  "tests_pass" | "lint_clean" | "ci_green" | "max_iterations" | "manual";

/** One step of a loop: a named action, the prompt to paste to the agent,
 * and the shell check that proves the step (null when the step has no
 * command of its own). */
export interface LoopStep {
  name: string;
  prompt: string;
  shell_check: string | null;
}

/** A worked example of the loop in use. */
export interface LoopExample {
  title: string;
  summary: string;
}

/** A single loop. Factual fields (slug, name, goal, check commands, exit
 * conditions, max iterations, step names and shell checks) are carried over
 * verbatim from the seed dataset; descriptive prose is rewritten in the
 * owner's own words. */
export interface Loop {
  slug: string;
  name: string;
  goal: string;
  description: string;
  category: string;
  trigger_type: TriggerType;
  trigger_config: TriggerConfig;
  kickoff_prompt: string;
  /** Null for loops driven by their prompt rather than one shell command;
   * see check_command_note in that case. */
  check_command: string | null;
  check_command_note?: string;
  exit_condition: string;
  exit_condition_type: ExitConditionType;
  exit_check_command: string | null;
  /** Null for loops with no fixed round cap; see max_iterations_note. */
  max_iterations: number | null;
  max_iterations_note?: string;
  first_step: string;
  steps: LoopStep[];
  guardrails: string[];
  examples: LoopExample[];
  tags: string[];
  compatible_agents: string[];
  /** How many install-bundle files this loop ships (0 when it has none). */
  install_bundle_files: number;
}

let cached: Loop[] | null = null;

/** Load every loop from the seed dataset (data/loops.json). */
export function getAllLoops(): Loop[] {
  if (cached) return cached;
  const path = join(process.cwd(), "data", "loops.json");
  const raw = readFileSync(path, "utf-8");
  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("data/loops.json must contain a JSON array of loops");
  }
  cached = parsed as Loop[];
  return cached;
}

/** Find one loop by its slug, or null when there is no such loop. */
export function getLoopBySlug(slug: string): Loop | null {
  return getAllLoops().find((loop) => loop.slug === slug) ?? null;
}

/**
 * One display-name map for agent slugs, shared by the home page and
 * the loop detail page so the same agent never reads two ways.
 * Unknown slugs fall back to a title-cased slug, never a raw slug.
 */
export const AGENT_DISPLAY_NAMES: Record<string, string> = {
  "claude-code": "Claude Code",
  cursor: "Cursor",
  codex: "Codex",
  "gemini-cli": "Gemini CLI",
  opencode: "OpenCode",
  any: "Any agent",
};

export function agentDisplayName(slug: string): string {
  const known = AGENT_DISPLAY_NAMES[slug];
  if (known) return known;
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/** Human label for a loop's trigger, from its trigger config only. */
export function triggerLabel(loop: Loop): string {
  if (loop.trigger_type === "manual") return "Manual";
  if ("interval" in loop.trigger_config)
    return `Every ${loop.trigger_config.interval}`;
  if ("event" in loop.trigger_config) {
    const event = loop.trigger_config.event;
    if (event === "file_edit") return "On file edit";
    if (event === "git_merge") return "On merge";
    return `On ${event}`;
  }
  return loop.trigger_type;
}
