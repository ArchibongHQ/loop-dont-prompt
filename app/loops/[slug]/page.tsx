import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { getAllLoops, getLoopBySlug, type Loop } from "@/lib/loops";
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

/** Human label for a loop's trigger, from its trigger config only. */
function triggerLabel(loop: Loop): string {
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

/** Every install-bundle file for this loop, as paths relative to the
 * bundle directory (files live under public/install-bundles/<slug>/). */
function bundleFiles(slug: string): string[] {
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
  return found.sort();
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
    <main className="min-h-screen w-full overflow-x-clip bg-[#0B0A08] font-sans text-[#F6F3EC]">
      <header className="w-full border-b border-[#2E2820]">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="text-base font-semibold tracking-tight text-[#F6F3EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
          >
            Loop, Don’t Prompt
          </Link>
          <Link
            href="/loops"
            className="text-sm font-medium text-[#F5B544] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
          >
            All loops
          </Link>
        </div>
      </header>

      <article className="w-full">
        <div className="mx-auto w-full max-w-6xl px-5 pt-16 pb-20 sm:px-8 lg:pt-20 lg:pb-28">
          <p className="flex flex-wrap gap-2">
            <span className="rounded-full border border-[#2E2820] px-3 py-1 font-mono text-xs text-[#C4BCA9]">
              {loop.category}
            </span>
            <span className="rounded-full border border-[#2E2820] px-3 py-1 font-mono text-xs text-[#C4BCA9]">
              {loop.trigger_type}
            </span>
          </p>
          <h1 className="mt-4 text-4xl leading-tight font-semibold tracking-tight text-[#F6F3EC] sm:text-5xl">
            {loop.name}
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#C4BCA9]">
            {loop.description}
          </p>

          {/* The facts: goal, trigger, check, exit, rounds. */}
          <div className="mt-10 w-full overflow-hidden rounded-2xl border border-[#2E2820] bg-[#14110D]">
            <dl className="grid w-full grid-cols-1 gap-px bg-[#2E2820] sm:grid-cols-2">
              <div className="bg-[#14110D] px-6 py-5">
                <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                  Goal
                </dt>
                <dd className="mt-2 text-base leading-relaxed text-[#F6F3EC]">
                  {loop.goal}
                </dd>
              </div>
              <div className="bg-[#14110D] px-6 py-5">
                <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                  Trigger
                </dt>
                <dd className="mt-2 text-base leading-relaxed text-[#F6F3EC]">
                  {triggerLabel(loop)}
                </dd>
              </div>
              <div className="bg-[#14110D] px-6 py-5">
                <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                  Check
                </dt>
                <dd className="mt-2 font-mono text-base break-words text-[#F6F3EC]">
                  {loop.check_command ??
                    loop.check_command_note ??
                    "See the steps below."}
                </dd>
              </div>
              <div className="bg-[#14110D] px-6 py-5">
                <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                  Exit condition
                </dt>
                <dd className="mt-2 text-base leading-relaxed text-[#F6F3EC]">
                  {loop.exit_condition}
                </dd>
              </div>
              <div className="bg-[#14110D] px-6 py-5">
                <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                  Max rounds
                </dt>
                <dd className="mt-2 text-base leading-relaxed text-[#F6F3EC]">
                  {loop.max_iterations === null
                    ? (loop.max_iterations_note ?? "No fixed cap")
                    : loop.max_iterations}
                </dd>
              </div>
              <div className="bg-[#14110D] px-6 py-5">
                <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                  First step
                </dt>
                <dd className="mt-2 text-base leading-relaxed text-[#F6F3EC]">
                  {loop.first_step}
                </dd>
              </div>
            </dl>
          </div>

          {/* Steps. */}
          <section className="mt-12">
            <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC] sm:text-3xl">
              Steps
            </h2>
            <ol className="mt-6 space-y-4">
              {loop.steps.map((step, index) => (
                <li
                  key={step.name}
                  className="rounded-2xl border border-[#2E2820] bg-[#14110D] p-6"
                >
                  <h3 className="text-xl font-semibold text-[#F6F3EC]">
                    <span className="font-mono text-[#F5B544]">
                      {index + 1}.{" "}
                    </span>
                    {step.name}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-[#C4BCA9]">
                    {step.prompt}
                  </p>
                  {step.shell_check ? (
                    <p className="mt-3 font-mono text-sm break-words text-[#F6F3EC]">
                      <span className="text-[#A89F8A]">check: </span>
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
              <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC] sm:text-3xl">
                Guardrails
              </h2>
              <ul className="mt-6 space-y-3">
                {loop.guardrails.map((rule) => (
                  <li
                    key={rule}
                    className="rounded-2xl border border-[#2E2820] bg-[#14110D] px-6 py-4 text-base leading-relaxed text-[#C4BCA9]"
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
              <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC] sm:text-3xl">
                Examples
              </h2>
              <ul className="mt-6 space-y-4">
                {loop.examples.map((example) => (
                  <li
                    key={example.title}
                    className="rounded-2xl border border-[#2E2820] bg-[#14110D] p-6"
                  >
                    <h3 className="text-xl font-semibold text-[#F6F3EC]">
                      {example.title}
                    </h3>
                    <p className="mt-2 text-base leading-relaxed text-[#C4BCA9]">
                      {example.summary}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* Kickoff: copy, or open straight in Claude Code. */}
          <section className="mt-12 rounded-2xl border border-[#F5B544] bg-[#1C1812] p-6 sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC] sm:text-3xl">
              Start this loop
            </h2>
            <p className="mt-3 font-mono text-base leading-relaxed break-words text-[#F6F3EC]">
              {loop.kickoff_prompt}
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <CopyButton text={loop.kickoff_prompt} />
              <a
                href={claudeLink}
                className="inline-flex items-center rounded-full bg-[#F5B544] px-4 py-2 text-sm font-semibold text-[#0B0A08] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
              >
                Open in Claude Code
              </a>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#C4BCA9]">
              The link fills the prompt box in Claude Code and sends
              nothing until you press Enter. Copy the prompt instead to
              use any other agent.
            </p>
          </section>

          {/* Install files, when this loop ships any. */}
          {files.length > 0 ? (
            <section className="mt-12">
              <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC] sm:text-3xl">
                Install files
              </h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#C4BCA9]">
                Download each file and place it at your project root,
                keeping the folder it sits in.
              </p>
              <ul className="mt-6 space-y-3">
                {files.map((file) => (
                  <li key={file}>
                    <a
                      href={`/install-bundles/${loop.slug}/${file}`}
                      download
                      className="block rounded-2xl border border-[#2E2820] bg-[#14110D] px-6 py-4 font-mono text-sm break-words text-[#F5B544] underline-offset-4 transition-opacity duration-200 hover:opacity-85 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
                    >
                      {file}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* Tags and compatible agents, from the data. */}
          {loop.tags.length > 0 || loop.compatible_agents.length > 0 ? (
            <section className="mt-12">
              <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC] sm:text-3xl">
                Works with
              </h2>
              {loop.compatible_agents.length > 0 ? (
                <ul className="mt-6 flex flex-wrap gap-3">
                  {loop.compatible_agents.map((agent) => (
                    <li
                      key={agent}
                      className="rounded-full border border-[#2E2820] bg-[#14110D] px-5 py-2.5 font-mono text-base text-[#F6F3EC]"
                    >
                      {agent}
                    </li>
                  ))}
                </ul>
              ) : null}
              {loop.tags.length > 0 ? (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {loop.tags.map((tag) => (
                    <li
                      key={tag}
                      className="rounded-full border border-[#2E2820] px-3 py-1 font-mono text-xs text-[#C4BCA9]"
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
              className="text-base font-medium text-[#F5B544] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
            >
              Back to all loops
            </Link>
          </p>
        </div>
      </article>

      <footer className="w-full border-t border-[#2E2820]">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 sm:px-8">
          <p className="text-sm text-[#A89F8A]">Loop, Don’t Prompt</p>
          <Link
            href="/loops"
            className="text-sm font-medium text-[#F5B544] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
          >
            Browse all loops
          </Link>
        </div>
      </footer>
    </main>
  );
}
