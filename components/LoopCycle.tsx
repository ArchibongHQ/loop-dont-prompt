"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Signature move: the loop you can scrub. As the visitor scrolls through
 * this section, the four passes of a loop light up in turn: run, check,
 * fix, repeat. Scroll position drives it, so scrubbing back runs the loop
 * backwards. With reduced motion every pass is shown at once and nothing
 * depends on scroll. Transform and opacity only.
 */
const PASSES = [
  {
    name: "Run",
    text: "The agent does the work: it writes the change, runs the command, or opens the PR.",
  },
  {
    name: "Check",
    text: "The check command runs and its output decides what happens next. No guessing.",
  },
  {
    name: "Fix",
    text: "When the check fails, the agent fixes the smallest root cause and runs it again.",
  },
  {
    name: "Repeat",
    text: "The loop keeps going until the exit condition passes, or the round limit is reached.",
  },
];

export default function LoopCycle() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(media.matches);
    media.addEventListener("change", onChange);
    if (media.matches) return () => media.removeEventListener("change", onChange);
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const total = rect.height - window.innerHeight * 0.6;
        const progress =
          total > 0
            ? Math.min(1, Math.max(0, -rect.top / total))
            : 0;
        setActive(Math.min(PASSES.length - 1, Math.floor(progress * PASSES.length)));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      media.removeEventListener("change", onChange);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div ref={ref} className="w-full">
      <div
        aria-hidden="true"
        className="mb-8 h-1 w-full overflow-hidden rounded-full bg-[#2E2820]"
      >
        <div
          className="h-full rounded-full bg-[#F5B544] transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{
            transform: `scaleX(${reduced ? 1 : (active + 1) / PASSES.length})`,
            transformOrigin: "left center",
          }}
        />
      </div>
      <ol className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {PASSES.map((pass, index) => {
          const isActive = reduced || index <= active;
          const isCurrent = !reduced && index === active;
          return (
            <li
              key={pass.name}
              className={`rounded-2xl border p-5 transition-opacity duration-300 motion-reduce:transition-none ${
                isActive
                  ? "border-[#F5B544] bg-[#1C1812] opacity-100"
                  : "border-[#2E2820] bg-[#14110D] opacity-60"
              }`}
            >
              <p className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                Pass {index + 1}
              </p>
              <p
                className={`mt-2 text-xl font-semibold ${
                  isCurrent ? "text-[#F5B544]" : "text-[#F6F3EC]"
                }`}
              >
                {pass.name}
              </p>
              <p className="mt-2 text-base leading-relaxed text-[#C4BCA9]">
                {pass.text}
              </p>
            </li>
          );
        })}
      </ol>
      <p className="mt-6 font-mono text-sm text-[#A89F8A]">
        Scroll to run the loop. Each pass ends at a check, and the check
        decides the next pass.
      </p>
    </div>
  );
}
