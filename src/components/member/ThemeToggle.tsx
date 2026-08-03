"use client";

import { useState, useTransition } from "react";
import { setThemeAction } from "@/app/actions/profile";
import { IconSun, IconMoon } from "@/components/icons";

export function ThemeToggle({ current }: { current: "LIGHT" | "DARK" }) {
  const [theme, setTheme] = useState<"LIGHT" | "DARK">(current);
  const [, startTransition] = useTransition();

  const choose = (t: "LIGHT" | "DARK") => {
    setTheme(t);
    document.documentElement.classList.toggle("dark", t === "DARK");
    startTransition(() => setThemeAction(t));
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      {([
        { v: "LIGHT", label: "Light", Icon: IconSun },
        { v: "DARK", label: "Dark", Icon: IconMoon },
      ] as const).map(({ v, label, Icon }) => (
        <button
          key={v}
          type="button"
          onClick={() => choose(v)}
          className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-semibold transition-colors ${
            theme === v
              ? "border-brand-400 bg-brand-50 text-brand-700"
              : "border-slate-200 bg-white text-ink-soft"
          }`}
        >
          <Icon width={18} height={18} />
          {label}
        </button>
      ))}
    </div>
  );
}
