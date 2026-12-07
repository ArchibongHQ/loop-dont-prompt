import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { getAllLoops, getLoopBySlug, type Loop } from "@/lib/loops";
import { agentDisplayName, triggerLabel } from "@/lib/labels";
import CopyButton from "@/components/CopyButton";

/**
 * Loop detail page. Read mode: the loop is the content — goal, trigger,
 * check, exit condition, steps, kickoff prompt, and install files.
 * Every word of loop content is rendered from data/loops.json through
 * lib/loops.ts. No counts, no metrics, no invented numbers.
 *
 * Agent deeplinks: only the Claude Code scheme is included, verified
 * against Anthropic's public docs (code.claude.com/docs/en/deep-links):
 * `claude-cli://open?q=<url-encoded prompt>`, prompt pre-filled and
 * never sent until Enter is pressed. Cursor and Codex schemes were
 * not verified against their vendors' own docs in this pass, so no
 * link is offered for them — the copy button covers every agent.
 */

export function generateStaticParams() {
  return getAllLoops().map((loop) => ({ slug: loop.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const loop = getLoopBySlug(slug);
  if (!loop) return { title: "Loop not found — Loop, Don’t Prompt" };
  return {
    title: `${loop.name} — Loop, Don’t Prompt`,
    description: loop.description,
  };
}

/** Fuller trigger label for the fact grid, from its trigger config only. */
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

/** The first path segment of a served bundle file maps back to the
 * dot-directory it belongs in inside the user's project. The host
 * does not serve dot-directories (see bundleFiles below), so the
 * files are stored without the leading dot and the page shows the
 * real install path. */
const DOT_DIRS: Record<string, string> = {
  cursor: ".cursor",
  claude: ".claude",
  ralph: ".ralph",
  loops: ".loops",
};

/** Where a bundle file belongs in the user's project, from its served
 * path: the first segment gets its leading dot back. */
function installPath(served: string): string {
  const [first, ...rest] = served.split("/");
  const dotted = DOT_DIRS[first] ?? first;
  return [dotted, ...rest].join("/");
}

/** Every install-bundle file for this loop.
 *
 * Files live under public/install-bundles/<slug>/ and are served
 * from there — but only from non-dot paths. The host does not serve
 * dot-directories, so a file stored under `.cursor/` (or `.claude/`,
 * `.ralph/`, `.loops/`) returned 404 live even though the detail
 * page linked to it. The files are therefore stored with the leading
 * dot stripped from each directory, and each entry carries both the
 * served path (the link) and the install path (the label — where the
 * file belongs in the user's project). */
function bundleFiles(slug: string): { served: string; install: string }[] {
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
  return found
    .sort()
    .map((served) => ({ served, install: installPath(served) }));
}

export default async function LoopPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const loop = getLoopBySlug(slug);
  if (!loop) notFound();

  const files = bundleFiles(loop.slug);
  const claudeLink = `claude-cli://open?q=${encodeURIComponent(loop.kickoff_prompt)}`;

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-ink font-sans text-heading">
      <header className="w-full border-b border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-base font-semibold tracking-tight text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Loop, Don’t Prompt
          </Link>
          <Link
            href="/loops"
            className="inline-flex min-h-11 items-center text-sm font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            All loops
          </Link>
        </div>
      </header>

      <article className="w-full">
        <div className="mx-auto w-full max-w-6xl px-5 pt-16 pb-20 sm:px-8 lg:pt-20 lg:pb-28">
          <p className="flex flex-wrap gap-2">
            <span className="rounded-full border border-line px-3 py-1 font-mono text-xs text-body">
              {loop.category}
            </span>
            <span className="rounded-full border border-line px-3 py-1 font-mono text-xs text-body">
              {triggerLabel(loop)}
            </span>
          </p>
          <h1 className="mt-4 text-4xl leading-tight font-semibold tracking-tight text-heading sm:text-5xl">
            {loop.name}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-body">
            {loop.description}
          </p>

          {/* The facts: goal, trigger, check, exit, rounds. */}
          <div className="mt-10 w-full overflow-hidden rounded-2xl border border-line bg-card">
            <dl className="grid w-full grid-cols-1 gap-px bg-line sm:grid-cols-2">
              <div className="bg-card px-6 py-5">
                <dt className="font-mono text-xs tracking-widest text-dim uppercase">
                  Goal
                </dt>
                <dd className="mt-2 text-base leading-relaxed text-heading">
                  {loop.goal}
                </dd>
              </div>
              <div className="bg-card px-6 py-5">
                <dt className="font-mono text-xs tracking-widest text-dim uppercase">
                  Trigger
                </dt>
                <dd className="mt-2 text-base leading-relaxed text-heading">
                  {triggerDetailLabel(loop)}
                </dd>
              </div>
              <div className="bg-card px-6 py-5">
                <dt className="font-mono text-xs tracking-widest text-dim uppercase">
                  Check
                </dt>
                <dd className="mt-2 font-mono text-base break-words text-heading">
                  {loop.check_command ??
                    loop.check_command_note ??
                    "See the steps below."}
                </dd>
              </div>
              <div className="bg-card px-6 py-5">
                <dt className="font-mono text-xs tracking-widest text-dim uppercase">
                  Exit condition
                </dt>
                <dd className="mt-2 text-base leading-relaxed text-heading">
                  {loop.exit_condition}
                </dd>
              </div>
              <div className="bg-card px-6 py-5">
                <dt className="font-mono text-xs tracking-widest text-dim uppercase">
                  Max rounds
                </dt>
                <dd className="mt-2 text-base leading-relaxed text-heading">
                  {loop.max_iterations === null
                    ? (loop.max_iterations_note ?? "No fixed cap")
                    : loop.max_iterations}
                </dd>
              </div>
              <div className="bg-card px-6 py-5">
                <dt className="font-mono text-xs tracking-widest text-dim uppercase">
                  First step
                </dt>
                <dd className="mt-2 text-base leading-relaxed text-heading">
                  {loop.first_step}
                </dd>
              </div>
            </dl>
          </div>

          {/* Steps. */}
          <section className="mt-12">
            <h2 className="text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
              Steps
            </h2>
            <ol className="mt-6 space-y-4">
              {loop.steps.map((step, index) => (
                <li
                  key={step.name}
                  className="rounded-2xl border border-line bg-card p-6"
                >
                  <h3 className="text-xl font-semibold text-heading">
                    <span className="font-mono text-accent">{index + 1}. </span>
                    {step.name}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-body">
                    {step.prompt}
                  </p>
                  {step.shell_check ? (
                    <p className="mt-3 font-mono text-sm break-words text-heading">
                      <span className="text-dim">check: </span>
                      {step.shell_check}
                    </p>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>

          {/* Guardrails, when the loop has any. */}
          {loop.guardrails.length > 0 ? (
            <section className="mt-12">
              <h2 className="text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
                Guardrails
              </h2>
              <ul className="mt-6 space-y-3">
                {loop.guardrails.map((rule) => (
                  <li
                    key={rule}
                    className="rounded-2xl border border-line bg-card px-6 py-4 text-base leading-relaxed text-body"
                  >
                    {rule}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* Worked examples, when the loop has any. */}
          {loop.examples.length > 0 ? (
            <section className="mt-12">
              <h2 className="text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
                Examples
              </h2>
              <ul className="mt-6 space-y-4">
                {loop.examples.map((example) => (
                  <li
                    key={example.title}
                    className="rounded-2xl border border-line bg-card p-6"
                  >
                    <h3 className="text-xl font-semibold text-heading">
                      {example.title}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-body">
                      {example.summary}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* Kickoff: copy, or open straight in Claude Code. */}
          <section className="mt-12 rounded-2xl border border-accent bg-raised p-6 sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
              Start this loop
            </h2>
            <p className="mt-3 font-mono text-base leading-relaxed break-words text-heading">
              {loop.kickoff_prompt}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <CopyButton text={loop.kickoff_prompt} />
              <a
                href={claudeLink}
                className="inline-flex items-center rounded-full bg-accent px-4 py-3 text-sm font-semibold text-ink transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Open in Claude Code
              </a>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-body">
              The link fills the prompt box in Claude Code and sends nothing
              until you press Enter. Copy the prompt instead to use any other
              agent.
            </p>
          </section>

          {/* Install files, when this loop ships any. */}
          {files.length > 0 ? (
            <section className="mt-12">
              <h2 className="text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
                Install files
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-body">
                Download each file and place it at your project root,
                under the folder shown. The download link drops the
                leading dot from the folder name; the folder shown is
                where the file belongs.
              </p>
              <ul className="mt-6 space-y-3">
                {files.map((file) => (
                  <li key={file.served}>
                    <a
                      href={`/install-bundles/${loop.slug}/${file.served}`}
                      download
                      className="block rounded-2xl border border-line bg-card px-6 py-4 font-mono text-sm break-words text-accent underline-offset-4 transition-opacity duration-200 hover:opacity-85 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {file.install}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* Tags and compatible agents, from the data. */}
          {loop.tags.length > 0 || loop.compatible_agents.length > 0 ? (
            <section className="mt-12">
              <h2 className="text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
                Works with
              </h2>
              {loop.compatible_agents.length > 0 ? (
                <ul className="mt-6 flex flex-wrap gap-3">
                  {loop.compatible_agents.map((agent) => (
                    <li
                      key={agent}
                      className="rounded-full border border-line bg-card px-5 py-2.5 font-mono text-base text-heading"
                    >
                      {agentDisplayName(agent)}
                    </li>
                  ))}
                </ul>
              ) : null}
              {loop.tags.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {loop.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-line px-3 py-1 font-mono text-xs text-body"
                    >
                      {tag}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}

          <p className="mt-12">
            <Link
              href="/loops"
              className="inline-flex min-h-11 items-center text-base font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Back to all loops
            </Link>
          </p>
        </div>
      </article>
    </main>
  );
}
