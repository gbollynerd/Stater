"use client";

import { useMemo, useState } from "react";
import { Card, EmptyState, Pill } from "@/components/ui";
import { formatMoney } from "@/lib/money";
import { IconArrowUp, IconGive } from "@/components/icons";

export type ChurchTxn = {
  id: string;
  type: "TITHE" | "OFFERING" | "PROJECT_DONATION";
  intendedKobo: number;
  createdAtISO: string;
  donorName: string;
  projectId: string | null;
  projectTitle: string | null;
};

type Tab = "ALL" | "TITHE" | "OFFERING" | "PROJECT_DONATION";

const tabs: { v: Tab; label: string }[] = [
  { v: "ALL", label: "All" },
  { v: "TITHE", label: "Tithes" },
  { v: "OFFERING", label: "Offerings" },
  { v: "PROJECT_DONATION", label: "Projects" },
];

export function ChurchPaymentsExplorer({
  txns,
  projects,
}: {
  txns: ChurchTxn[];
  projects: { id: string; title: string }[];
}) {
  const [tab, setTab] = useState<Tab>("ALL");
  const [projectId, setProjectId] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const filtered = useMemo(() => {
    return txns.filter((t) => {
      if (tab !== "ALL" && t.type !== tab) return false;
      if (tab === "PROJECT_DONATION" && projectId && t.projectId !== projectId) return false;
      const d = t.createdAtISO.slice(0, 10);
      if (from && d < from) return false;
      if (to && d > to) return false;
      return true;
    });
  }, [txns, tab, projectId, from, to]);

  const total = filtered.reduce((s, t) => s + t.intendedKobo, 0);
  const inputCls = "rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-ink outline-none focus:border-brand-400";

  return (
    <div className="space-y-4">
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
        {tabs.map((t) => (
          <button
            key={t.v}
            onClick={() => setTab(t.v)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              tab === t.v ? "bg-brand-500 text-white" : "bg-white text-ink-soft"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card className="space-y-3 p-4">
        {tab === "PROJECT_DONATION" && (
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-faint">Project</span>
            <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className={`${inputCls} w-full`}>
              <option value="">All projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </label>
        )}
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-faint">From</span>
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={`${inputCls} w-full`} />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-medium text-ink-faint">To</span>
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className={`${inputCls} w-full`} />
          </label>
        </div>
      </Card>

      <div className="flex items-center justify-between rounded-2xl bg-brand-500 px-5 py-4 text-white">
        <div>
          <p className="text-xs text-white/70">{filtered.length} payments</p>
          <p className="text-xs text-white/70">Total received</p>
        </div>
        <p className="text-2xl font-extrabold">{formatMoney(total, "NGN")}</p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No payments in this view" subtitle="Try a different filter or date range." />
      ) : (
        <Card className="divide-y divide-slate-100 px-4">
          {filtered.map((t) => (
            <div key={t.id} className="flex items-center gap-3 py-3">
              <div className={`flex h-10 w-10 items-center justify-center rounded-full ${t.type === "PROJECT_DONATION" ? "bg-tile-blue" : "bg-tile-gold"} text-ink`}>
                {t.type === "PROJECT_DONATION" ? <IconGive width={18} height={18} /> : <IconArrowUp width={18} height={18} />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">
                  {t.type === "PROJECT_DONATION" ? t.projectTitle ?? "Project gift" : t.type === "TITHE" ? "Tithe" : "Offering"}
                </p>
                <p className="truncate text-xs text-ink-faint">
                  {t.donorName} · {new Date(t.createdAtISO).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                </p>
              </div>
              <p className="text-sm font-bold text-ink">{formatMoney(t.intendedKobo, "NGN")}</p>
            </div>
          ))}
        </Card>
      )}
    </div>
  );
}
