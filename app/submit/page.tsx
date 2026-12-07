"use client";

import { useState } from "react";
import DocShell from "@/components/DocShell";

/**
 * Submit page. A form that builds a pre-filled GitHub issue URL for
 * this repo and opens it. No backend, no accounts — the issue is the
 * submission, and every submission is reviewed before publication.
 */

const REPO_ISSUES_NEW =
  "https://github.com/ArchibongHQ/loop-dont-prompt/issues/new";

const inputClass =
  "w-full rounded-lg border border-[#2E2820] bg-[#14110D] px-4 py-3 text-base text-[#F6F3EC] placeholder:text-[#A89F8A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]";

const labelClass = "mb-2 block text-sm font-medium text-[#F6F3EC]";

const fieldHintClass = "mt-2 text-sm leading-relaxed text-[#A89F8A]";

export default function SubmitPage() {
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [trigger, setTrigger] = useState("");
  const [checkCommand, setCheckCommand] = useState("");
  const [exitCondition, setExitCondition] = useState("");
  const [maxIterations, setMaxIterations] = useState("");
  const [steps, setSteps] = useState("");

  function buildIssueUrl() {
    const body = [
      "## Goal",
      goal.trim() || "(not filled in)",
      "",
      "## Trigger",
      trigger.trim() || "(not filled in)",
      "",
      "## Check command",
      checkCommand.trim() ? `\`${checkCommand.trim()}\`` : "(not filled in)",
      "",
      "## Exit condition",
      exitCondition.trim() || "(not filled in)",
      "",
      "## Max iterations",
      maxIterations.trim() || "(not filled in)",
      "",
      "## Steps",
      steps.trim() || "(not filled in)",
    ].join("\n");
    const params = new URLSearchParams({
      title: name.trim() ? `New loop: ${name.trim()}` : "New loop",
      body,
    });
    return `${REPO_ISSUES_NEW}?${params.toString()}`;
  }

  function openIssue(event: React.FormEvent) {
    event.preventDefault();
    window.open(buildIssueUrl(), "_blank", "noopener,noreferrer");
  }

  return (
    <DocShell
      eyebrow="Submit"
      title="Share a loop that works"
      intro="Found a loop that keeps a job green? Send it in. Your submission opens as a GitHub issue, and every submission is reviewed before it is published on the site."
    >
      <form onSubmit={openIssue} className="space-y-6">
        <div>
          <label htmlFor="loop-name" className={labelClass}>
            Loop name
          </label>
          <input
            id="loop-name"
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Test until green"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="goal" className={labelClass}>
            Goal
          </label>
          <textarea
            id="goal"
            value={goal}
            onChange={(event) => setGoal(event.target.value)}
            placeholder="What has to be true when the loop stops?"
            required
            rows={3}
            className={inputClass}
          />
          <p className={fieldHintClass}>
            One plain sentence. The goal is what the check has to prove.
          </p>
        </div>

        <div>
          <label htmlFor="trigger" className={labelClass}>
            Trigger
          </label>
          <input
            id="trigger"
            type="text"
            value={trigger}
            onChange={(event) => setTrigger(event.target.value)}
            placeholder="Manual, every 10 minutes, or on pre-commit"
            required
            className={inputClass}
          />
          <p className={fieldHintClass}>
            How the loop starts: by hand, on a schedule, or on an event.
          </p>
        </div>

        <div>
          <label htmlFor="check-command" className={labelClass}>
            Check command
          </label>
          <input
            id="check-command"
            type="text"
            value={checkCommand}
            onChange={(event) => setCheckCommand(event.target.value)}
            placeholder="npm run build"
            required
            className={`${inputClass} font-mono text-sm`}
          />
          <p className={fieldHintClass}>
            The command the agent runs after every pass to prove the goal.
          </p>
        </div>

        <div>
          <label htmlFor="exit-condition" className={labelClass}>
            Exit condition
          </label>
          <input
            id="exit-condition"
            type="text"
            value={exitCondition}
            onChange={(event) => setExitCondition(event.target.value)}
            placeholder="Build exits 0"
            required
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="max-iterations" className={labelClass}>
            Max iterations
          </label>
          <input
            id="max-iterations"
            type="number"
            min={1}
            value={maxIterations}
            onChange={(event) => setMaxIterations(event.target.value)}
            placeholder="10"
            required
            className={inputClass}
          />
          <p className={fieldHintClass}>
            The round cap. A loop never runs forever — it stops at the cap
            even if the check has not passed yet.
          </p>
        </div>

        <div>
          <label htmlFor="steps" className={labelClass}>
            Steps
          </label>
          <textarea
            id="steps"
            value={steps}
            onChange={(event) => setSteps(event.target.value)}
            placeholder={"1. Run the check\n2. Fix what failed\n3. Run the check again"}
            required
            rows={5}
            className={inputClass}
          />
          <p className={fieldHintClass}>
            One step per line: what the agent does on each pass.
          </p>
        </div>

        <button
          type="submit"
          className="inline-flex cursor-pointer items-center rounded-full bg-[#F5B544] px-6 py-3 text-base font-semibold text-[#0B0A08] transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
        >
          Open as a GitHub issue
        </button>
        <p className="text-sm leading-relaxed text-[#A89F8A]">
          This opens a pre-filled issue on GitHub in a new tab. Nothing is
          sent from this page itself — no account here, no backend, no data
          stored. Submissions are reviewed before publication, so a loop
          appears on the site only after it has been checked.
        </p>
      </form>
    </DocShell>
  );
}
