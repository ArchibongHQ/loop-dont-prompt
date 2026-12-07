import Link from "next/link";
import DocShell from "@/components/DocShell";

/**
 * Terms page. Loops and kickoff prompts are provided as-is without
 * warranty; the user is responsible for reviewing agent actions in
 * their own repos and environments; submissions must be the
 * submitter's own work to share; misleading, harmful, or spam content
 * may be removed.
 */

export const metadata = {
  title: "Terms — Loop, Don’t Prompt",
  description:
    "Terms of use for Loop, Don’t Prompt: loops are provided as-is, and you are responsible for reviewing what your agent does.",
};

const linkClass =
  "font-medium text-[#F5B544] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]";

export default function TermsPage() {
  return (
    <DocShell
      eyebrow="Terms"
      title="Use the loops. Check the work."
      intro="These are the terms for using this site. They are short on purpose: the loops are free to use, and the responsibility for what your agent does with them stays with you."
    >
      <div className="space-y-10">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC]">
            Provided as-is, without warranty
          </h2>
          <p className="mt-4 leading-relaxed text-[#C4BCA9]">
            The loops, kickoff prompts, and install files on this site are
            provided as-is, without warranty of any kind. They may not fit
            your project, your agent, or your workflow, and they may stop
            working as tools change. Use them at your own judgement.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC]">
            You are responsible for your agent
          </h2>
          <p className="mt-4 leading-relaxed text-[#C4BCA9]">
            A loop tells an agent to keep working until a check passes. That
            agent runs in your repos and your environments, editing your
            files and running your commands. Review what it does before you
            merge it, ship it, or run it anywhere that matters. This site
            does not run your agent, and it is not responsible for changes
            your agent makes.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC]">
            Submissions must be your own work to share
          </h2>
          <p className="mt-4 leading-relaxed text-[#C4BCA9]">
            If you submit a loop through the{" "}
            <Link href="/submit" className={linkClass}>
              submit form
            </Link>
            , it must be your own work, or work you have the right to share.
            Do not submit someone else&rsquo;s writing, prompts, or files as
            your own, and do not submit anything you do not have permission
            to publish.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC]">
            Content may be removed
          </h2>
          <p className="mt-4 leading-relaxed text-[#C4BCA9]">
            Submissions are reviewed before publication. Misleading, harmful,
            or spam content may be removed, and published content may be
            taken down if it turns out to be any of those things. The goal is
            a directory of loops people can trust, and anything that works
            against that goal does not stay up.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC]">
            Changes to these terms
          </h2>
          <p className="mt-4 leading-relaxed text-[#C4BCA9]">
            These terms may change as the site grows. The version on this
            page is the one in force. Continued use of the site after a
            change means you accept the updated terms.
          </p>
        </section>
      </div>
    </DocShell>
  );
}
