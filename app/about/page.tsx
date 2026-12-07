import Link from "next/link";
import { getAllLoops } from "@/lib/loops";
import DocShell from "@/components/DocShell";

/**
 * About page. What a loop is versus a prompt, how to use the site,
 * and what the site holds. Loop and bundle counts come from
 * data/loops.json through lib/loops.ts — never hard-coded.
 */

export const metadata = {
  title: "About — Loop, Don’t Prompt",
  description:
    "What a loop is, how it differs from a prompt, and how to use this directory of agent loops.",
};

const linkClass =
  "font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export default function AboutPage() {
  const loops = getAllLoops();
  const withBundles = loops.filter((loop) => loop.install_bundle_files > 0);

  return (
    <DocShell
      eyebrow="About"
      title="A loop keeps going until the job is done"
      intro="A prompt asks once. A loop asks again — and again — until the check passes. This site collects loops you can hand to your coding agent instead of re-prompting it by hand."
    >
      <div className="space-y-12">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-heading">
            A prompt is one shot. A loop is a finish line.
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line p-6">
              <p className="font-mono text-xs tracking-widest text-dim uppercase">
                A prompt
              </p>
              <p className="mt-3 leading-relaxed text-body">
                A one-shot instruction. You write it, the agent runs once,
                and you read the result. If the tests still fail, you write
                another prompt — and another — until you give up or it works.
              </p>
            </div>
            <div className="rounded-2xl border border-accent p-6">
              <p className="font-mono text-xs tracking-widest text-accent uppercase">
                A loop
              </p>
              <p className="mt-3 leading-relaxed text-body">
                A goal, a check command, and an exit condition, handed to the
                agent as one kickoff. The agent works a pass, runs the check,
                reads the failure, and goes again — until the check passes or
                the round cap is reached. You prompt once; the loop does the
                re-prompting.
              </p>
            </div>
          </div>
          <p className="mt-6 leading-relaxed text-body">
            Between passes, feedback gates decide what happens next: the
            check output, the guardrails, and the exit condition. A loop is
            not an agent running forever — it stops the moment its check
            proves the goal is met.
          </p>
          <div className="mt-6 rounded-2xl border border-line bg-card p-6 font-mono text-sm leading-loose">
            <p>
              <span className="text-dim">loop: </span>
              <span className="text-heading">build-until-green</span>
            </p>
            <p>
              <span className="text-dim">goal: </span>
              <span className="text-heading">the project builds clean</span>
            </p>
            <p>
              <span className="text-dim">check: </span>
              <span className="text-accent">npm run build</span>
            </p>
            <p>
              <span className="text-dim">exit: </span>
              <span className="text-heading">
                build exits 0, or 10 rounds pass
              </span>
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-heading">
            How to use this site
          </h2>
          <ol className="mt-6 space-y-4">
            {[
              {
                step: "1",
                name: "Browse a loop",
                text: "Find one for the job in front of you: testing, building, linting, or shipping a pull request.",
              },
              {
                step: "2",
                name: "Copy the kickoff",
                text: "Copy the kickoff prompt, or use the agent deeplink to open it straight in your agent. The kickoff carries the goal, the check, and the exit condition in one paste.",
              },
              {
                step: "3",
                name: "Paste it into your agent",
                text: "The agent starts the first pass and keeps going from there. You watch the check, not the chat.",
              },
              {
                step: "4",
                name: "Install the files for hook loops",
                text: "Some loops run on an event — a commit, an edit, a merge — instead of by hand. Install their files at your project root, then restart your agent so it picks them up.",
              },
            ].map((item) => (
              <li
                key={item.step}
                className="flex gap-4 rounded-2xl border border-line p-6"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-accent font-mono text-sm text-accent">
                  {item.step}
                </span>
                <div>
                  <p className="font-semibold text-heading">{item.name}</p>
                  <p className="mt-1 leading-relaxed text-body">
                    {item.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-heading">
            What this site holds
          </h2>
          <p className="mt-4 leading-relaxed text-body">
            The directory holds{" "}
            <span className="font-semibold text-heading">
              {loops.length} loops
            </span>
            , covering manual loops you start by hand, interval loops that
            run on a schedule, and event loops that fire on a hook.{" "}
            <span className="font-semibold text-heading">
              {withBundles.length} of them
            </span>{" "}
            ship install bundles — the files you drop at your project root
            so the loop runs when its event fires.
          </p>
          <p className="mt-4 leading-relaxed text-body">
            Every loop shows its goal, its check command, its exit condition,
            and its round cap up front, so you know exactly when it is done
            before you paste anything.{" "}
            <Link href="/loops" className={linkClass}>
              Browse all loops
            </Link>
            .
          </p>
        </section>
      </div>
    </DocShell>
  );
}
