"use client";

import { useMemo, useState } from "react";
import { useFormState } from "react-dom";
import { giveAction } from "@/app/actions/giving";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";

type Project = { id: string; title: string };
type Church = { id: string; name: string; projects: Project[] };

const NAIRA = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });
const fmt = (n: number) => NAIRA.format(n);

type GiftType = "TITHE" | "OFFERING" | "PROJECT_DONATION";

export function GiveForm({
  churches,
  homeChurchId,
  balanceKobo,
  initialType = "TITHE",
  initialProjectId,
}: {
  churches: Church[];
  homeChurchId: string | null;
  balanceKobo: number;
  initialType?: GiftType;
  initialProjectId?: string;
}) {
  const [state, action] = useFormState(giveAction, undefined);
  const [type, setType] = useState<GiftType>(initialType);
  const [churchId, setChurchId] = useState<string>(
    (initialProjectId ? churches.find((c) => c.projects.some((p) => p.id === initialProjectId))?.id : "") ||
      homeChurchId ||
      churches[0]?.id ||
      ""
  );
  const [projectId, setProjectId] = useState<string>(initialProjectId ?? "");
  const [amount, setAmount] = useState<string>("");

  const selectedChurch = useMemo(() => churches.find((c) => c.id === churchId), [churches, churchId]);

  const amt = Number(amount) || 0;
  const fee = Math.floor(amt * 0.015);
  const total = amt + fee;
  const balance = balanceKobo / 100;
  const insufficient = total > balance;

  return (
    <form action={action} className="space-y-5">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state?.ok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{state.ok}</p>
      ) : null}

      {/* type toggle */}
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1">
        {(
          [
            ["TITHE", "Tithe"],
            ["OFFERING", "Offering"],
            ["PROJECT_DONATION", "Project"],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setType(val)}
            className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
              type === val ? "bg-white text-brand-700 shadow-sm" : "text-ink-soft"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <Field label="Church">
        <select
          name="churchId"
          value={churchId}
          onChange={(e) => {
            setChurchId(e.target.value);
            setProjectId("");
          }}
          className={inputClass}
        >
          {churches.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {c.id === homeChurchId ? " (home)" : ""}
            </option>
          ))}
        </select>
      </Field>

      {type === "PROJECT_DONATION" && (
        <Field label="Project">
          {selectedChurch && selectedChurch.projects.length > 0 ? (
            <select name="projectId" value={projectId} onChange={(e) => setProjectId(e.target.value)} className={inputClass} required>
              <option value="" disabled>
                Choose a project
              </option>
              {selectedChurch.projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
          ) : (
            <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-ink-faint">
              This church has no active projects.
            </p>
          )}
        </Field>
      )}

      <Field label="Amount">
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-ink-faint">₦</span>
          <input
            name="amount"
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            className={`${inputClass} pl-9 text-2xl font-bold`}
          />
        </div>
      </Field>

      <input type="hidden" name="type" value={type} />

      <label className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-card">
        <input name="anonymous" type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-500" />
        <span className="text-sm text-ink-soft">Give anonymously</span>
      </label>

      {/* fee breakdown (giver covers the fee) */}
      <div className="rounded-xl bg-white p-4 shadow-card">
        <div className="flex justify-between text-sm text-ink-soft">
          <span>Your gift</span>
          <span className="font-semibold text-ink">{fmt(amt)}</span>
        </div>
        <div className="mt-2 flex justify-between text-sm text-ink-soft">
          <span>Platform fee (1.5%)</span>
          <span className="font-semibold text-ink">{fmt(fee)}</span>
        </div>
        <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 text-sm">
          <span className="font-semibold text-ink">Total from wallet</span>
          <span className="font-extrabold text-brand-600">{fmt(total)}</span>
        </div>
        <p className="mt-2 text-xs text-ink-faint">
          The church receives your full gift of {fmt(amt)}. Wallet balance: {fmt(balance)}.
        </p>
      </div>

      <SubmitButton pendingText="Sending gift…" variant={insufficient ? "outline" : "primary"}>
        {insufficient ? "Top up wallet to give" : `Give ${amt > 0 ? fmt(amt) : ""}`}
      </SubmitButton>
    </form>
  );
}
