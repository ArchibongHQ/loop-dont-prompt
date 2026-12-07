import DocShell from "@/components/DocShell";

/**
 * Privacy page. Rewritten for v1: no accounts, no tracking, no data
 * collected. The copy button runs entirely in the browser; install
 * files are downloaded, nothing is uploaded.
 */

export const metadata = {
  title: "Privacy — Loop, Don’t Prompt",
  description:
    "Privacy policy for Loop, Don’t Prompt: no accounts, no tracking, no data collected.",
};

export default function PrivacyPage() {
  return (
    <DocShell
      eyebrow="Privacy"
      title="No accounts. No tracking. No data."
      intro="This site does not collect anything about you. There is nothing to sign up for, nothing watching you, and nothing leaving your browser."
    >
      <div className="space-y-10">
        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC]">
            What we do not collect
          </h2>
          <p className="mt-4 leading-relaxed text-[#C4BCA9]">
            There are no accounts on this site, so there is no name, email,
            or password to store. There is no analytics and no tracking
            script, so your visits, searches, and clicks are not recorded.
            There are no cookies set by this site, and nothing you do here is
            sent to any third party.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC]">
            The copy button runs in your browser
          </h2>
          <p className="mt-4 leading-relaxed text-[#C4BCA9]">
            When you copy a kickoff prompt, the text moves from the page to
            your clipboard entirely inside your browser. No copy is sent to a
            server, logged, or stored anywhere. The same goes for searching
            and filtering the loop list — that all happens on your device.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC]">
            Downloads, not uploads
          </h2>
          <p className="mt-4 leading-relaxed text-[#C4BCA9]">
            Install files are downloaded to your machine. Nothing is
            uploaded from it: this site never asks for your files, your code,
            or access to your repositories.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC]">
            Links out
          </h2>
          <p className="mt-4 leading-relaxed text-[#C4BCA9]">
            Some pages link to GitHub — to fork the repo, or to open a
            submission issue. GitHub has its own privacy policy, and it
            applies once you leave this site. What you do on GitHub is
            between you and GitHub.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F6F3EC]">
            Changes to this policy
          </h2>
          <p className="mt-4 leading-relaxed text-[#C4BCA9]">
            If this site ever starts collecting anything — for example, if
            accounts or analytics are added — this page will say so plainly
            before it happens. Version 1 collects nothing, and that is the
            whole policy.
          </p>
        </section>
      </div>
    </DocShell>
  );
}
