"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Reveal on scroll. Transform and opacity only, and only when the visitor
 * has not asked for reduced motion. With reduced motion the content is
 * simply there: no hidden initial state, no animation.
 */
export default function Reveal({
  children,
  className = "",
  delayMs = 0,
}: {
  children: ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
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
    const el = ref.current;
    if (!el) return () => media.removeEventListener("change", onChange);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => {
      media.removeEventListener("change", onChange);
      observer.disconnect();
    };
  }, []);

  const hidden = !reduced && !visible;
  return (
    <div
      ref={ref}
      style={delayMs ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`${className} ${
        hidden
          ? "translate-y-6 opacity-0"
          : "translate-y-0 opacity-100"
      } transition-transform transition-opacity duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none`}
    >
      {children}
    </div>
  );
}
