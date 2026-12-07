import Link from "next/link";
import DocShell from "@/components/DocShell";

/**
 * Install / Fork page. Two sections on one page: how to use a loop in
 * your own agent, and how to fork this repo and contribute.
 */

export const metadata = {
  title: "Install and fork — Loop, Don’t Prompt",
  description:
    "How to use a loop in your own agent, and how to fork this repo, run it locally, and contribute.",
};

const linkClass =
  "font-medium text-[#F5B544] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]";

const steps = [
  {
    step: "1",
    name: "Copy the kickoff",
    text: "Open the loop and copy its kickoff prompt. It carries the goal, the check command, and the exit condition in one paste.",
  },
  {
    step: "2",
    name: "Install the files for hook loops",
    text: "If the loop runs on an event — a commit, an edit, a merge — download its install bundle and place the files at your project root, where your agent reads its hooks.",
  },
  {
    step: "3",
    name: "Restart your agent",
    text: "Restart the agent so it picks up the new files. The loop runs the next time its event fires — you do not paste anything for hook loops.",
  },
  {
    step: "4",
    name: "Watch the check",
    text: "The agent works each pass and runs the check. When the check passes, the loop stops. If it hits the round cap first, read the last check output and decide what to change.",
  },
];

export default function InstallPage() {
  return (
    <DocShell
      eyebrow="Install"
      title="Use a loop, or fork the site"
      intro="Two ways in: run a loop in your own agent, or take a copy of this whole site and make it yours."
    >
      <div className="space-y-12">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC]">
            Use a loop in your own agent
          </h2>
          <ol className="mt-6 space-y-4">
            {steps.map((item) => (
              <li
                key={item.step}
                className="flex gap-4 rounded-2xl border border-[#2E2820] p-6"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F5B544] font-mono text-sm text-[#F5B544]">
                  {item.step}
                </span>
                <div>
                  <p className="font-semibold text-[#F6F3EC]">{item.name}</p>
                  <p className="mt-1 leading-relaxed text-[#C4BCA9]">
                    {item.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-6 leading-relaxed text-[#C4BCA9]">
            Loops work with any agent that takes a prompt and runs shell
            commands — Claude Code, Cursor, Codex, Gemini CLI, OpenCode, and
            the rest.{" "}
            <Link href="/loops" className={linkClass}>
              Browse all loops
            </Link>{" "}
            to find one for your job.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC]">
            Fork this repo
          </h2>
          <p className="mt-4 leading-relaxed text-[#C4BCA9]">
            This site is open source. Fork it, run it locally, and send
            improvements back as a pull request — new loops, better copy, or
            fixes to the pages.
          </p>
          <ol className="mt-6 space-y-4">
            <li className="flex gap-4 rounded-2xl border border-[#2E2820] p-6">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F5B544] font-mono text-sm text-[#F5B544]">
                1
              </span>
              <div>
                <p className="font-semibold text-[#F6F3EC]">Fork the repo</p>
                <p className="mt-1 leading-relaxed text-[#C4BCA9]">
                  <a
                    href="https://github.com/ArchibongHQ/loop-dont-prompt/fork"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={linkClass}
                  >
                    Fork loop-dont-prompt on GitHub
                  </a>
                  . Your fork is your copy to change.
                </p>
              </div>
            </li>
            <li className="flex gap-4 rounded-2xl border border-[#2E2820] p-6">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F5B544] font-mono text-sm text-[#F5B544]">
                2
              </span>
              <div>
                <p className="font-semibold text-[#F6F3EC]">
                  Clone it and run it
                </p>
                <pre className="mt-3 overflow-x-auto rounded-xl border border-[#2E2820] bg-[#14110D] p-4 font-mono text-sm leading-relaxed text-[#F6F3EC]">
                  {`git clone https://github.com/ArchibongHQ/loop-dont-prompt.git
cd loop-dont-prompt
npm install
npm run dev`}
                </pre>
                <p className="mt-3 leading-relaxed text-[#C4BCA9]">
                  The site runs at localhost:3000. No accounts, no env vars,
                  and no database are needed for v1.
                </p>
              </div>
            </li>
            <li className="flex gap-4 rounded-2xl border border-[#2E2820] p-6">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#F5B544] font-mono text-sm text-[#F5B544]">
                3
              </span>
              <div>
                <p className="font-semibold text-[#F6F3EC]">Contribute</p>
                <p className="mt-1 leading-relaxed text-[#C4BCA9]">
                  Work on a branch off main, keep commits small and atomic,
                  and open a pull request against main. To add a loop instead
                  of code, use the{" "}
                  <Link href="/submit" className={linkClass}>
                    submit form
                  </Link>
                  .
                </p>
              </div>
            </li>
          </ol>
        </section>
      </div>
    </DocShell>
  );
}
