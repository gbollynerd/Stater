"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Card, LogoTile, ProgressBar, Pill, EmptyState } from "@/components/ui";
import { IconFilter } from "@/components/icons";
import { formatMoney } from "@/lib/money";

export type ProjectCard = {
  id: string;
  title: string;
  description: string;
  category: string;
  churchId: string;
  churchName: string;
  colorSeed: string;
  raisedKobo: number;
  goalKobo: number | null;
  createdAt: string; // ISO
};

type Sort = "newest" | "oldest" | "raised" | "goal";

export function ProjectsExplorer({
  projects,
  homeChurchId,
  categories,
  currency = "NGN",
}: {
  projects: ProjectCard[];
  homeChurchId: string | null;
  categories: string[];
  currency?: string;
}) {
  const fmt = (kobo: number) => formatMoney(kobo, currency);
  const [scope, setScope] = useState<"all" | "mine">(homeChurchId ? "mine" : "all");
  const [category, setCategory] = useState<string>("");
  const [minAmt, setMinAmt] = useState<string>("");
  const [maxAmt, setMaxAmt] = useState<string>("");
  const [sort, setSort] = useState<Sort>("newest");
  const [showFilters, setShowFilters] = useState(false);

  const filtered = useMemo(() => {
    let list = [...projects];
    if (scope === "mine" && homeChurchId) list = list.filter((p) => p.churchId === homeChurchId);
    if (category) list = list.filter((p) => p.category === category);
    const min = Number(minAmt) * 100;
    const max = Number(maxAmt) * 100;
    if (minAmt) list = list.filter((p) => (p.goalKobo ?? p.raisedKobo) >= min);
    if (maxAmt) list = list.filter((p) => (p.goalKobo ?? p.raisedKobo) <= max);

    switch (sort) {
      case "newest":
        list.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
        break;
      case "oldest":
        list.sort((a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
        break;
      case "raised":
        list.sort((a, b) => b.raisedKobo - a.raisedKobo);
        break;
      case "goal":
        list.sort((a, b) => (b.goalKobo ?? 0) - (a.goalKobo ?? 0));
        break;
    }
    return list;
  }, [projects, scope, category, minAmt, maxAmt, sort, homeChurchId]);

  const selectCls =
    "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand-400";

  return (
    <div className="space-y-4">
      {/* scope + filter toggle */}
      <div className="flex items-center gap-2">
        <div className="grid flex-1 grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
          {([
            ["mine", "My church"],
            ["all", "All churches"],
          ] as const).map(([v, label]) => (
            <button
              key={v}
              onClick={() => setScope(v)}
              disabled={v === "mine" && !homeChurchId}
              className={`rounded-lg py-2 text-sm font-semibold transition-colors disabled:opacity-40 ${
                scope === v ? "bg-white text-brand-700 shadow-sm" : "text-ink-soft"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          onClick={() => setShowFilters((s) => !s)}
          className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
            showFilters ? "border-brand-400 bg-brand-50 text-brand-600" : "border-slate-200 bg-white text-ink-soft"
          }`}
          aria-label="Filters"
        >
          <IconFilter width={18} height={18} />
        </button>
      </div>

      {showFilters && (
        <Card className="space-y-3 p-4">
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-faint">Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value)} className={`${selectCls} w-full`}>
                <option value="">All</option>
                {categories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-faint">Sort by</span>
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className={`${selectCls} w-full`}>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
                <option value="raised">Most raised</option>
                <option value="goal">Largest goal</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-faint">Min goal (₦)</span>
              <input value={minAmt} onChange={(e) => setMinAmt(e.target.value)} type="number" className={`${selectCls} w-full`} placeholder="0" />
            </label>
            <label className="block">
              <span className="mb-1 block text-xs font-medium text-ink-faint">Max goal (₦)</span>
              <input value={maxAmt} onChange={(e) => setMaxAmt(e.target.value)} type="number" className={`${selectCls} w-full`} placeholder="Any" />
            </label>
          </div>
        </Card>
      )}

      <p className="text-xs text-ink-faint">
        {filtered.length} {filtered.length === 1 ? "project" : "projects"}
      </p>

      {filtered.length === 0 ? (
        <EmptyState title="No projects match" subtitle="Try widening your filters." />
      ) : (
        <div className="space-y-4">
          {filtered.map((p) => (
            <Link key={p.id} href={`/app/member/projects/${p.id}`} className="block">
              <Card className="p-4">
                <div className="flex items-start gap-3">
                  <LogoTile name={p.title} seed={p.colorSeed} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-ink">{p.title}</p>
                      {p.category ? <Pill tone="muted">{p.category}</Pill> : null}
                    </div>
                    <p className="truncate text-xs text-ink-faint">{p.churchName}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-baseline justify-between text-sm">
                  <span className="font-bold text-ink">{fmt(p.raisedKobo)}</span>
                  {p.goalKobo ? <span className="text-ink-faint">of {fmt(p.goalKobo)}</span> : null}
                </div>
                {p.goalKobo ? (
                  <div className="mt-2">
                    <ProgressBar value={p.raisedKobo} max={p.goalKobo} />
                  </div>
                ) : null}
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
