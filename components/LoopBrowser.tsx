"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Loop } from "@/lib/loops";

/** Human label for a loop's trigger, from its trigger config only. */
function triggerLabel(loop: Loop): string {
  if (loop.trigger_type === "manual") return "Manual";
  if ("interval" in loop.trigger_config)
    return `Every ${loop.trigger_config.interval}`;
  if ("event" in loop.trigger_config) {
    const event = loop.trigger_config.event;
    if (event === "file_edit") return "On file edit";
    if (event === "git_merge") return "On merge";
    return `On ${event}`;
  }
  return loop.trigger_type;
}

const TRIGGER_FILTERS = [
  { value: "all", label: "All triggers" },
  { value: "manual", label: "Manual" },
  { value: "interval", label: "Interval" },
  { value: "event", label: "Event" },
] as const;

type TriggerFilter = (typeof TRIGGER_FILTERS)[number]["value"];

/**
 * Browse controls and loop cards. Search matches name and goal;
 * filters narrow by trigger type and category. Every card links to
 * the loop's detail page. All text comes from the dataset.
 */
export default function LoopBrowser({
  loops,
  categories,
}: {
  loops: Loop[];
  categories: string[];
}) {
  const [query, setQuery] = useState("");
  const [trigger, setTrigger] = useState<TriggerFilter>("all");
  const [category, setCategory] = useState("all");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return loops.filter((loop) => {
      if (trigger !== "all" && loop.trigger_type !== trigger) return false;
      if (category !== "all" && loop.category !== category) return false;
      if (!q) return true;
      return (
        loop.name.toLowerCase().includes(q) ||
        loop.goal.toLowerCase().includes(q)
      );
    });
  }, [loops, query, trigger, category]);

  return (
    <div>
      {/* Search and filters. */}
      <div className="rounded-2xl border border-[#2E2820] bg-[#14110D] p-5 sm:p-6">
        <label
          htmlFor="loop-search"
          className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase"
        >
          Search loops
        </label>
        <input
          id="loop-search"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search by name or goal"
          className="mt-2 w-full rounded-xl border border-[#2E2820] bg-[#0B0A08] px-4 py-3 text-base text-[#F6F3EC] placeholder:text-[#A89F8A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
        />
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by trigger">
          {TRIGGER_FILTERS.map((option) => {
            const active = trigger === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setTrigger(option.value)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544] ${
                  active
                    ? "border-[#F5B544] bg-[#F5B544] text-[#0B0A08]"
                    : "border-[#2E2820] bg-transparent text-[#F6F3EC]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
          <button
            type="button"
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
            className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544] ${
              category === "all"
                ? "border-[#F5B544] bg-[#F5B544] text-[#0B0A08]"
                : "border-[#2E2820] bg-transparent text-[#F6F3EC]"
            }`}
          >
            All categories
          </button>
          {categories.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(item)}
                className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544] ${
                  active
                    ? "border-[#F5B544] bg-[#F5B544] text-[#0B0A08]"
                    : "border-[#2E2820] bg-transparent text-[#F6F3EC]"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Cards. */}
      {visible.length > 0 ? (
        <ul className="mt-6 grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
          {visible.map((loop) => (
            <li key={loop.slug} className="h-full">
              <Link
                href={`/loops/${loop.slug}`}
                className="flex h-full flex-col rounded-2xl border border-[#2E2820] bg-[#14110D] p-6 transition-opacity duration-200 hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
              >
                <p className="flex flex-wrap gap-2">
                  <span className="rounded-full border border-[#2E2820] px-3 py-1 font-mono text-xs text-[#C4BCA9]">
                    {loop.category}
                  </span>
                  <span className="rounded-full border border-[#2E2820] px-3 py-1 font-mono text-xs text-[#C4BCA9]">
                    {triggerLabel(loop)}
                  </span>
                </p>
                <h2 className="mt-4 text-xl font-semibold text-[#F6F3EC]">
                  {loop.name}
                </h2>
                <p className="mt-2 flex-1 text-base leading-relaxed text-[#C4BCA9]">
                  {loop.goal}
                </p>
                <dl className="mt-5 space-y-2 border-t border-[#2E2820] pt-4">
                  <div className="flex flex-wrap gap-x-3">
                    <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                      Max rounds
                    </dt>
                    <dd className="text-sm text-[#F6F3EC]">
                      {loop.max_iterations === null
                        ? (loop.max_iterations_note ?? "No fixed cap")
                        : loop.max_iterations}
                    </dd>
                  </div>
                  <div className="flex flex-wrap gap-x-3">
                    <dt className="font-mono text-xs tracking-widest text-[#A89F8A] uppercase">
                      Check
                    </dt>
                    <dd className="font-mono text-sm break-words text-[#F6F3EC]">
                      {loop.check_command ?? loop.check_command_note ?? "See the loop for details."}
                    </dd>
                  </div>
                </dl>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-2xl border border-[#2E2820] bg-[#14110D] p-6 sm:p-8">
          <h2 className="text-xl font-semibold text-[#F6F3EC]">
            No loops match that search
          </h2>
          <p className="mt-2 text-base leading-relaxed text-[#C4BCA9]">
            Try a different word, or clear a filter to see the full
            directory again.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setTrigger("all");
              setCategory("all");
            }}
            className="mt-5 cursor-pointer rounded-full border border-[#F5B544] bg-transparent px-4 py-2 text-sm font-medium text-[#F5B544] transition-opacity duration-200 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B544]"
          >
            Clear search and filters
          </button>
        </div>
      )}
    </div>
  );
}
