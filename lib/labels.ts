import type { Loop } from "./loops";

/**
 * Shared display labels. Client-safe: no Node imports, so client
 * components (LoopBrowser) can use these without dragging node:fs
 * into the browser bundle.
 */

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
