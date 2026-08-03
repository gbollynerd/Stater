"use client";

import { useState } from "react";
import { CAUSES } from "@/lib/constants";

const MAX = 3;

/** Chips that submit as name="causes"; enforces a max of 3 selections. */
export function CausesPicker({ initial = [] }: { initial?: string[] }) {
  const [selected, setSelected] = useState<string[]>(initial.slice(0, MAX));

  const toggle = (c: string) => {
    setSelected((prev) => {
      if (prev.includes(c)) return prev.filter((x) => x !== c);
      if (prev.length >= MAX) return prev;
      return [...prev, c];
    });
  };

  return (
    <div>
      {/* hidden inputs carry the actual form values */}
      {selected.map((c) => (
        <input key={c} type="hidden" name="causes" value={c} />
      ))}
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs text-ink-faint">Pick up to {MAX}</span>
        <span className="text-xs font-semibold text-ink-soft">
          {selected.length}/{MAX}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {CAUSES.map((c) => {
          const active = selected.includes(c);
          const disabled = !active && selected.length >= MAX;
          return (
            <button
              key={c}
              type="button"
              onClick={() => toggle(c)}
              disabled={disabled}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                active
                  ? "border-brand-400 bg-brand-500 text-white"
                  : disabled
                  ? "border-slate-200 bg-white text-ink-faint opacity-50"
                  : "border-slate-200 bg-white text-ink-soft hover:border-brand-300"
              }`}
            >
              {c}
            </button>
          );
        })}
      </div>
    </div>
  );
}
