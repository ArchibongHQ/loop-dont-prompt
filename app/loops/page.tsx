import Link from "next/link";
import { getAllLoops } from "@/lib/loops";
import LoopBrowser from "@/components/LoopBrowser";

/**
 * Browse page. Read mode: the listing is the content — search and
 * filters above a card grid, every card linking to its detail page.
 * Every loop is rendered from data/loops.json through lib/loops.ts.
 * No counts, no metrics, no invented numbers.
 */

export const metadata = {
  title: "Browse all loops — Loop, Don’t Prompt",
  description:
    "Browse every loop: find one for the job in front of you, read its goal and its check, then copy the kickoff prompt.",
};

export default function LoopsPage() {
  const loops = getAllLoops();
  const categories = [...new Set(loops.map((loop) => loop.category))].sort();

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
            href="/"
            className="inline-flex min-h-11 items-center text-sm font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Back to home
          </Link>
        </div>
      </header>

      <section className="w-full">
        <div className="mx-auto w-full max-w-6xl px-5 pt-16 pb-8 sm:px-8 lg:pt-20">
          <p className="font-mono text-xs tracking-widest text-accent uppercase">
            Browse all loops
          </p>
          <h1 className="mt-4 text-4xl leading-tight font-semibold tracking-tight text-heading sm:text-5xl">
            Find a loop for the job
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-body">
            Search by name or goal, or narrow by trigger and category. Each loop
            carries its goal and its check, so you know exactly when it is done.
          </p>
        </div>
      </section>

      <section className="w-full">
        <div className="mx-auto w-full max-w-6xl px-5 pb-20 sm:px-8 lg:pb-28">
          <LoopBrowser loops={loops} categories={categories} />
        </div>
      </section>
    </main>
  );
}
