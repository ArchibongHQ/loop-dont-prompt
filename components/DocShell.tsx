import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Shared shell for the Read pages (About, Submit, Install, Privacy,
 * Terms). Same dark ink and amber tokens as the browse pages, same
 * header, and a narrow reading column for the content.
 */
export default function DocShell({
  eyebrow,
  title,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  children: ReactNode;
}) {
  return (
    <main className="min-h-screen w-full overflow-x-clip bg-ink font-sans text-heading">
      <header className="w-full border-b border-line">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-base font-semibold tracking-tight text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Loop, Don&rsquo;t Prompt
          </Link>
          <Link
            href="/loops"
            className="inline-flex min-h-11 items-center text-sm font-medium text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Browse all loops
          </Link>
        </div>
      </header>

      <section className="w-full">
        <div className="mx-auto w-full max-w-3xl px-5 pt-16 pb-8 sm:px-8 lg:pt-20">
          <p className="font-mono text-xs tracking-widest text-accent uppercase">
            {eyebrow}
          </p>
          <h1 className="mt-4 text-4xl leading-tight font-semibold tracking-tight text-heading sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-body">{intro}</p>
        </div>
      </section>

      <section className="w-full">
        <div className="mx-auto w-full max-w-3xl px-5 pb-20 sm:px-8 lg:pb-28">
          {children}
        </div>
      </section>
    </main>
  );
}
