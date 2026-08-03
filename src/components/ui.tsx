import * as React from "react";
import Link from "next/link";

export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`rounded-2xl bg-white shadow-card ${className}`}>{children}</div>
  );
}

export function SectionTitle({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">{children}</h2>
      {action}
    </div>
  );
}

const seedMap: Record<string, string> = {
  brand: "bg-tile-sage text-ink",
  coin: "bg-tile-gold text-ink",
  ink: "bg-brand-500 text-white",
  blue: "bg-tile-blue text-ink",
  rose: "bg-tile-rose text-ink",
  lilac: "bg-tile-lilac text-ink",
};

/** A generated logo tile using the entity's initials + a seed color. */
export function LogoTile({
  name,
  seed = "brand",
  size = 44,
}: {
  name: string;
  seed?: string;
  size?: number;
}) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <div
      className={`flex items-center justify-center rounded-2xl font-bold ${seedMap[seed] ?? seedMap.brand}`}
      style={{ width: size, height: size, fontSize: size * 0.34 }}
    >
      {initials}
    </div>
  );
}

export function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-brand-100">
        <div className="h-full rounded-full bg-coin-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="mt-1 text-xs font-medium text-ink-soft">{pct}% funded</div>
    </div>
  );
}

export function Pill({
  children,
  tone = "brand",
}: {
  children: React.ReactNode;
  tone?: "brand" | "coin" | "muted" | "success";
}) {
  const tones: Record<string, string> = {
    brand: "bg-brand-50 text-brand-700",
    coin: "bg-amber-50 text-coin-600",
    muted: "bg-slate-100 text-ink-soft",
    success: "bg-brand-50 text-brand-600",
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function LinkButton({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: React.ReactNode;
  variant?: "primary" | "ghost" | "outline";
  className?: string;
}) {
  const variants: Record<string, string> = {
    primary: "bg-brand-500 text-white shadow-pop hover:bg-brand-600",
    ghost: "bg-brand-50 text-brand-700 hover:bg-brand-100",
    outline: "border border-slate-200 bg-white text-ink hover:border-slate-300",
  };
  return (
    <Link
      href={href}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${variants[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-ink-soft">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-ink-faint">{hint}</span> : null}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-[15px] text-ink outline-none placeholder:text-ink-faint focus:border-brand-400 focus:ring-2 focus:ring-brand-100";

export function EmptyState({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 px-4 py-10 text-center">
      <p className="text-sm font-semibold text-ink">{title}</p>
      {subtitle ? <p className="mt-1 text-sm text-ink-faint">{subtitle}</p> : null}
    </div>
  );
}
