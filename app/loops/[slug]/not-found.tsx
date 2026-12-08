import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Loop not found — Loop, Don’t Prompt",
};

/**
 * Unknown loop slug: a real 404 page with a way back, not a 500.
 * Rendered when the detail page calls notFound() for a slug with
 * no loop in the dataset.
 */
export default function LoopNotFound() {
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

      <div className="mx-auto w-full max-w-6xl px-5 pt-16 pb-20 sm:px-8 lg:pt-20 lg:pb-28">
        <p className="font-mono text-xs tracking-widest text-accent uppercase">
          404 — Not found
        </p>
        <h1 className="mt-4 text-4xl leading-tight font-semibold tracking-tight text-heading sm:text-5xl">
          No loop with that name
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-body">
          There is no loop at this address. It may have been renamed, or
          the link may have a typo. Browse the full directory to find
          the loop you were looking for.
        </p>
        <p className="mt-8">
          <Link
            href="/loops"
            className="inline-block rounded-full bg-accent px-6 py-3 text-base font-semibold text-ink transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Browse all loops
          </Link>
        </p>
      </div>
    </main>
  );
}
