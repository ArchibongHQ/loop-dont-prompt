"use client";

import { useState } from "react";

/** Copy a loop kickoff prompt to the clipboard. One small client leaf. */
export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-accent bg-transparent px-4 py-3 font-mono text-sm font-medium text-accent transition-opacity duration-200 hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      {copied ? "Copied to clipboard" : "Copy kickoff prompt"}
    </button>
  );
}
