"use client";

import { useFormStatus } from "react-dom";

export function SubmitButton({
  children,
  pendingText,
  variant = "primary",
  className = "",
}: {
  children: React.ReactNode;
  pendingText?: string;
  variant?: "primary" | "coin" | "outline";
  className?: string;
}) {
  const { pending } = useFormStatus();
  const variants: Record<string, string> = {
    primary: "bg-brand-500 text-white shadow-pop hover:bg-brand-600",
    coin: "bg-coin-500 text-white hover:bg-coin-600",
    outline: "border border-slate-200 bg-white text-ink hover:border-slate-300",
  };
  return (
    <button
      type="submit"
      disabled={pending}
      className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold transition-colors disabled:opacity-60 ${variants[variant]} ${className}`}
    >
      {pending ? pendingText ?? "Please wait…" : children}
    </button>
  );
}
