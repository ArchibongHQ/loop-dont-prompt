import Link from "next/link";
import { getAllLoops, getLoopBySlug } from "@/lib/loops";
import CopyButton from "@/components/CopyButton";
import HeroPanel from "@/components/HeroPanel";
import LoopCycle from "@/components/LoopCycle";
import Reveal from "@/components/Reveal";

/**
 * Home page. Persuade mode: one offer, one action (Browse all loops).
 * Every loop on this page is rendered from data/loops.json through
 * lib/loops.ts. No counts, no metrics, no invented numbers.
 */

const FEATURED_SLUGS = [
  "test-until-green",
  "build-until-green",
  "lint-typecheck-fix",
  "ralph-story-executor",
];

const HOW_IT_WORKS = [
  {
    step: "1",
    name: "Browse",
    text: "Find a loop for the job in front of you: testing, building, linting, or shipping a pull request.",
  },
  {
    step: "2",
    name: "Copy",
    text: "Copy the kickoff prompt. It carries the goal, the check, and the exit condition in one paste.",
  },
  {
    step: "3",
    name: "Paste",
    text: "Paste the prompt into your agent. It starts the first pass and keeps going from there.",
  },
  {
    step: "4",
    name: "Install",
    text: "For hook loops, install the files at your project root, so the loop runs when the event fires.",
  },
];

const COMPATIBLE_AGENTS = [
  "Claude Code",
  "Cursor",
  "Codex",
  "Gemini CLI",
  "OpenCode",
];

export default function Home() {
  const trending = getLoopBySlug("ship-pr-until-green");
  const all = getAllLoops();
  const featured = FEATURED_SLUGS.map((slug) =>
    all.find((loop) => loop.slug === slug),
  ).filter((loop): loop is NonNullable<typeof loop> => Boolean(loop));

  const heroLines = trending
    ? [
        { label: "loop:", value: trending.slug, tone: "ink" as const },
        { label: "goal:", value: trending.goal, tone: "ink" as const },
        {
          label: "check:",
          value: trending.check_command ?? "see the loop",
          tone: "accent" as const,
        },
        {
          label: "max rounds:",
          value:
            trending.max_iterations === null
              ? "no fixed cap"
              : String(trending.max_iterations),
          tone: "ink" as const,
        },
        { label: "exit:", value: trending.exit_condition, tone: "ink" as const },
        {
          label: "status:",
          value: "looping until green",
          tone: "green" as const,
        },
      ]
    : [];

  return (
    <main className="min-h-screen w-full overflow-x-clip bg-[#0B0A08] font-sans text-[#F6F3EC]">
      {/* Header: wordmark plus the one action. */}
      <header className="w-full border-b border-[#2E2820]">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <p className="text-base font-semibold tracking-tight">
            Loop, Don’t Prompt
          </p>
          <Link
            href="/loops"
            className="rounded-full bg-[#F5B544] px-4 py-2 text-sm font-semibold text-[#0B0A08] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
          >
            Browse all loops
          </Link>
        </div>
      </header>

      {/* Act 1, hook: hero. Headline left, live loop panel right. */}
      <section className="w-full">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 pt-16 pb-20 sm:px-8 lg:grid-cols-2 lg:pt-24 lg:pb-28">
          <Reveal>
            <p className="font-mono text-xs tracking-widest text-[#F5B544] uppercase">
              A directory of agent loops
            </p>
            <h1 className="mt-4 text-5xl leading-[1.05] font-semibold tracking-tight text-[#F6F3EC] sm:text-6xl lg:text-7xl">
              Loop, Don’t Prompt
            </h1>
            <p className="mt-5 text-2xl leading-snug font-medium text-[#F6F3EC] sm:text-3xl">
              Stop prompting. Start looping.
            </p>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#C4BCA9]">
              A loop names a goal, a check, and the condition that ends it,
              then keeps prompting the agent until the work is actually done.
              Browse the directory, copy a kickoff prompt, and let the loop
              run.
            </p>
            <div className="mt-8">
              <Link
                href="/loops"
                className="inline-block rounded-full bg-[#F5B544] px-6 py-3 text-base font-semibold text-[#0B0A08] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
              >
                Browse all loops
              </Link>
            </div>
          </Reveal>
          <Reveal delayMs={150}>
            <HeroPanel lines={heroLines} />
          </Reveal>
        </div>
      </section>

      {/* Act 2, tension and turn: a prompt ends once, a loop keeps going. */}
      <section className="w-full border-t border-[#2E2820]">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <Reveal>
            <h2 className="max-w-2xl text-3xl leading-tight font-semibold tracking-tight text-[#F6F3EC] sm:text-4xl">
              A prompt asks once. A loop finishes the job.
            </h2>
          </Reveal>
          <div className="mt-10 grid w-full grid-cols-1 gap-4 lg:grid-cols-2">
            <Reveal>
              <article className="h-full rounded-2xl border border-[#2E2820] bg-[#14110D] p-6 sm:p-8">
                <p className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                  The prompt
                </p>
                <h3 className="mt-3 text-2xl font-semibold text-[#F6F3EC]">
                  One shot, then you start over
                </h3>
                <p className="mt-3 text-lg leading-relaxed text-[#C4BCA9]">
                  A prompt is a one-shot instruction. You ask once, the agent
                  answers once, and when the result is wrong you write a new
                  prompt and begin again from the top.
                </p>
              </article>
            </Reveal>
            <Reveal delayMs={120}>
              <article className="h-full rounded-2xl border border-[#F5B544] bg-[#1C1812] p-6 sm:p-8">
                <p className="font-mono text-xs tracking-widest text-[#F5B544] uppercase">
                  The loop
                </p>
                <h3 className="mt-3 text-2xl font-semibold text-[#F6F3EC]">
                  It keeps going until the goal is met
                </h3>
                <p className="mt-3 text-lg leading-relaxed text-[#C4BCA9]">
                  A loop keeps prompting the agent until the goal is met.
                  Between passes sit feedback gates: the check output decides
                  what happens next, and the loop only stops when the exit
                  condition passes or the round limit is reached.
                </p>
              </article>
            </Reveal>
          </div>
          <div className="mt-12">
            <Reveal>
              <LoopCycle />
            </Reveal>
          </div>
        </div>
      </section>

      {/* Act 3, substance: the trending loop, rendered from the data. */}
      {trending ? (
        <section className="w-full border-t border-[#2E2820]">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
            <Reveal>
              <p className="font-mono text-xs tracking-widest text-[#F5B544] uppercase">
                Trending loop
              </p>
              <h2 className="mt-3 text-3xl leading-tight font-semibold tracking-tight text-[#F6F3EC] sm:text-4xl">
                {trending.name}
              </h2>
              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#C4BCA9]">
                {trending.description}
              </p>
            </Reveal>
            <Reveal delayMs={120}>
              <div className="mt-8 w-full overflow-hidden rounded-2xl border border-[#2E2820] bg-[#14110D]">
                <dl className="grid w-full grid-cols-1 gap-px bg-[#2E2820] sm:grid-cols-2">
                  <div className="bg-[#14110D] px-6 py-5">
                    <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                      Goal
                    </dt>
                    <dd className="mt-2 text-base leading-relaxed text-[#F6F3EC]">
                      {trending.goal}
                    </dd>
                  </div>
                  <div className="bg-[#14110D] px-6 py-5">
                    <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                      Check
                    </dt>
                    <dd className="mt-2 font-mono text-base break-words text-[#F6F3EC]">
                      {trending.check_command ?? "See the loop for details."}
                    </dd>
                  </div>
                  <div className="bg-[#14110D] px-6 py-5">
                    <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                      Max rounds
                    </dt>
                    <dd className="mt-2 text-base leading-relaxed text-[#F6F3EC]">
                      {trending.max_iterations === null
                        ? "No fixed cap"
                        : trending.max_iterations}
                    </dd>
                  </div>
                  <div className="bg-[#14110D] px-6 py-5">
                    <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                      Exit condition
                    </dt>
                    <dd className="mt-2 text-base leading-relaxed text-[#F6F3EC]">
                      {trending.exit_condition}
                    </dd>
                  </div>
                </dl>
                <div className="border-t border-[#2E2820] px-6 py-5">
                  <p className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                    Step 1: {trending.steps[0]?.name ?? "Start the loop"}
                  </p>
                  <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#C4BCA9]">
                    {trending.steps[0]?.prompt ??
                      "Open the loop to see its first step."}
                  </p>
                  <div className="mt-5">
                    <CopyButton text={trending.kickoff_prompt} />
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ) : null}

      {/* Act 4, range: featured loops, rendered from the data. */}
      <section className="w-full border-t border-[#2E2820]">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <Reveal>
            <h2 className="text-3xl leading-tight font-semibold tracking-tight text-[#F6F3EC] sm:text-4xl">
              Featured loops
            </h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#C4BCA9]">
              Four loops to start with. Each one carries its goal and its
              check, so you know exactly when it is done.
            </p>
          </Reveal>
          <div className="mt-10 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
            {featured.map((loop, index) => (
              <Reveal key={loop.slug} delayMs={index * 80}>
                <article className="flex h-full flex-col rounded-2xl border border-[#2E2820] bg-[#14110D] p-6">
                  <h3 className="text-xl font-semibold text-[#F6F3EC]">
                    {loop.name}
                  </h3>
                  <p className="mt-2 flex-1 text-base leading-relaxed text-[#C4BCA9]">
                    {loop.description}
                  </p>
                  <dl className="mt-5 space-y-2 border-t border-[#2E2820] pt-4">
                    <div className="flex flex-wrap gap-x-3">
                      <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                        Goal
                      </dt>
                      <dd className="text-sm text-[#F6F3EC]">{loop.goal}</dd>
                    </div>
                    <div className="flex flex-wrap gap-x-3">
                      <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                        Check
                      </dt>
                      <dd className="font-mono text-sm break-words text-[#F6F3EC]">
                        {loop.check_command ?? "See the loop for details."}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-5">
                    <CopyButton text={loop.kickoff_prompt} />
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* How it works: four steps, left aligned, one after the other. */}
      <section className="w-full border-t border-[#2E2820]">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <Reveal>
            <h2 className="text-3xl leading-tight font-semibold tracking-tight text-[#F6F3EC] sm:text-4xl">
              How it works
            </h2>
          </Reveal>
          <ol className="mt-10 grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS.map((item, index) => (
              <Reveal key={item.name} delayMs={index * 80}>
                <li className="h-full rounded-2xl border border-[#2E2820] bg-[#14110D] p-6">
                  <p className="font-mono text-2xl font-semibold text-[#F5B544]">
                    {item.step}
                  </p>
                  <h3 className="mt-3 text-xl font-semibold text-[#F6F3EC]">
                    {item.name}
                  </h3>
                  <p className="mt-2 text-base leading-relaxed text-[#C4BCA9]">
                    {item.text}
                  </p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* Compatible agents. */}
      <section className="w-full border-t border-[#2E2820]">
        <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-24">
          <Reveal>
            <h2 className="text-3xl leading-tight font-semibold tracking-tight text-[#F6F3EC] sm:text-4xl">
              Works with your agent
            </h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#C4BCA9]">
              A loop is plain text: a goal, a check, and an exit condition.
              Paste the kickoff prompt into any of these agents and the loop
              runs the same way.
            </p>
          </Reveal>
          <Reveal delayMs={120}>
            <ul className="mt-8 flex w-full flex-wrap gap-3">
              {COMPATIBLE_AGENTS.map((agent) => (
                <li
                  key={agent}
                  className="rounded-full border border-[#2E2820] bg-[#14110D] px-5 py-2.5 font-mono text-base text-[#F6F3EC]"
                >
                  {agent}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Close: the one action, repeated once, then a quiet footer. */}
      <section className="w-full border-t border-[#2E2820]">
        <div className="mx-auto w-full max-w-6xl px-5 py-20 text-left sm:px-8 lg:py-28">
          <Reveal>
            <h2 className="max-w-2xl text-4xl leading-tight font-semibold tracking-tight text-[#F6F3EC] sm:text-5xl">
              Stop prompting. Start looping.
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#C4BCA9]">
              Pick a loop for the job in front of you, copy its kickoff
              prompt, and let the agent work until the check passes.
            </p>
            <div className="mt-8">
              <Link
                href="/loops"
                className="inline-block rounded-full bg-[#F5B544] px-6 py-3 text-base font-semibold text-[#0B0A08] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
              >
                Browse all loops
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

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
