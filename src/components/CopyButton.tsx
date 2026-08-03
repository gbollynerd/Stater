"use client";

import { useState } from "react";

export function CopyButton({ text, label = "Copy link" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-ink-soft hover:border-brand-300 hover:text-brand-600"
    >
      {copied ? "Copied ✓" : label}
    </button>
  );
}
