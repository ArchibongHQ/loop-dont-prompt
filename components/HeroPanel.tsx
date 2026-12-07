"use client";

import { useEffect, useRef } from "react";

/**
 * Hero panel: a terminal that shows a real loop from the dataset. Its two
 * planes move at different rates as the visitor scrolls, so the panel has
 * depth: the glow drifts slowly, the terminal a little faster. Transform
 * only, and frozen entirely under reduced motion.
 */
export default function HeroPanel({
  lines,
}: {
  lines: { label: string; value: string; tone: "dim" | "ink" | "accent" | "green" }[];
}) {
  const glowRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const y = window.scrollY;
        if (glowRef.current) {
          glowRef.current.style.transform = `translateY(${y * 0.12}px)`;
        }
        if (panelRef.current) {
          panelRef.current.style.transform = `translateY(${y * -0.05}px)`;
        }
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toneClass: Record<string, string> = {
    dim: "text-dim",
    ink: "text-heading",
    accent: "text-accent",
    green: "text-ok",
  };

  return (
    <div className="relative w-full">
      <div
        ref={glowRef}
        aria-hidden="true"
        className="absolute -top-10 right-0 h-56 w-56 rounded-full bg-accent opacity-10 blur-3xl motion-reduce:hidden"
      />
      <div
        ref={panelRef}
        className="relative w-full overflow-hidden rounded-2xl border border-line bg-card shadow-[0_24px_60px_-24px_rgba(0,0,0,0.8)]"
      >
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <span aria-hidden="true" className="h-3 w-3 rounded-full bg-red" />
          <span aria-hidden="true" className="h-3 w-3 rounded-full bg-accent" />
          <span aria-hidden="true" className="h-3 w-3 rounded-full bg-ok" />
          <span className="ml-2 font-mono text-xs text-dim">
            loop run
          </span>
        </div>
        <dl className="space-y-3 px-4 py-5 font-mono text-sm leading-relaxed sm:px-5 sm:text-base">
          {lines.map((line) => (
            <div key={line.label} className="flex flex-wrap gap-x-3">
              <dt className="shrink-0 text-dim">{line.label}</dt>
              <dd className={`min-w-0 break-words ${toneClass[line.tone]}`}>
                {line.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
