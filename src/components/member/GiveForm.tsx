"use client";

import { useMemo, useState } from "react";
import { useFormState } from "react-dom";
import { giveAction } from "@/app/actions/giving";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";
import { formatCurrencyAmount, koboToCurrency } from "@/lib/money";

type Project = { id: string; title: string };
type Church = { id: string; name: string; projects: Project[] };
type Method = { id: string; brand: string | null; last4: string };

const SYMBOL: Record<string, string> = { NGN: "₦", USD: "$", GBP: "£", EUR: "€", GHS: "₵", KES: "KSh" };
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type GiftType = "PROJECT_DONATION" | "TITHE" | "OFFERING";

export function GiveForm({
  churches,
  homeChurchId,
  balanceKobo,
  currency = "NGN",
  methods = [],
  initialType = "PROJECT_DONATION",
  initialProjectId,
}: {
  churches: Church[];
  homeChurchId: string | null;
  balanceKobo: number;
  currency?: string;
  methods?: Method[];
  initialType?: GiftType;
  initialProjectId?: string;
}) {
  const [state, action] = useFormState(giveAction, undefined);
  const fmt = (n: number) => formatCurrencyAmount(n, currency);
  const symbol = SYMBOL[currency] ?? "₦";

  const [type, setType] = useState<GiftType>(initialType);
  const [churchId, setChurchId] = useState<string>(
    (initialProjectId ? churches.find((c) => c.projects.some((p) => p.id === initialProjectId))?.id : "") ||
      homeChurchId ||
      churches[0]?.id ||
      ""
  );
  const [projectId, setProjectId] = useState<string>(initialProjectId ?? "");
  const [amount, setAmount] = useState<string>("");
  const [funding, setFunding] = useState<string>("WALLET"); // "WALLET" | method id
  const [recurring, setRecurring] = useState(false);
  const [interval, setInterval] = useState<"MONTHLY" | "WEEKLY">("MONTHLY");

  const selectedChurch = useMemo(() => churches.find((c) => c.id === churchId), [churches, churchId]);

  const amt = Number(amount) || 0;
  const fee = amt * 0.015;
  const total = amt + fee;
  const balance = koboToCurrency(balanceKobo, currency);
  const usingWallet = funding === "WALLET";
  const insufficient = usingWallet && !recurring && total > balance;

  const fundingSource = usingWallet ? "WALLET" : "PAYMENT_METHOD";
  const paymentMethodId = usingWallet ? "" : funding;

  return (
    <form action={action} className="space-y-5">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state?.ok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-ink">{state.ok}</p>
      ) : null}

      <input type="hidden" name="currency" value={currency} />
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="fundingSource" value={fundingSource} />
      <input type="hidden" name="paymentMethodId" value={paymentMethodId} />
      {recurring ? <input type="hidden" name="recurring" value="on" /> : null}
      <input type="hidden" name="interval" value={interval} />

      {/* type toggle — project first */}
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1">
        {(
          [
            ["PROJECT_DONATION", "Project"],
            ["TITHE", "Tithe"],
            ["OFFERING", "Offering"],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setType(val)}
            className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
              type === val ? "bg-white text-ink shadow-sm" : "text-ink-soft"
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
            <p className="rounded-xl bg-slate-100 px-4 py-3 text-sm text-ink-faint">This church has no active projects.</p>
          )}
        </Field>
      )}

      <Field label="Amount">
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-ink-faint">{symbol}</span>
          <input
            name="amount"
            type="number"
            min="1"
            inputMode="decimal"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            className={`${inputClass} pl-10 text-2xl font-bold`}
          />
        </div>
      </Field>

      {/* Pay from */}
      <Field label="Pay from">
        <select value={funding} onChange={(e) => setFunding(e.target.value)} className={inputClass}>
          <option value="WALLET">My wallet ({fmt(balance)})</option>
          {methods.map((m) => (
            <option key={m.id} value={m.id}>
              {m.brand ?? "Card"} •••• {m.last4}
            </option>
          ))}
        </select>
      </Field>

      {/* Anonymous (one-off only) */}
      {!recurring && (
        <label className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-card">
          <input name="anonymous" type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-500" />
          <span className="text-sm text-ink-soft">Give anonymously</span>
        </label>
      )}

      {/* Make automatic */}
      <label className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-card">
        <input
          type="checkbox"
          checked={recurring}
          onChange={(e) => setRecurring(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 text-brand-500"
        />
        <span className="text-sm text-ink-soft">Make this payment automatic</span>
      </label>

      {recurring && (
        <div className="space-y-3 rounded-2xl bg-white p-4 shadow-card">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Frequency">
              <select value={interval} onChange={(e) => setInterval(e.target.value as any)} className={inputClass}>
                <option value="MONTHLY">Monthly</option>
                <option value="WEEKLY">Weekly</option>
              </select>
            </Field>
            <Field label={interval === "MONTHLY" ? "Day of month" : "Day of week"}>
              {interval === "MONTHLY" ? (
                <select name="dayOfInterval" defaultValue="1" className={inputClass}>
                  {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              ) : (
                <select name="dayOfInterval" defaultValue="1" className={inputClass}>
                  {WEEKDAYS.map((w, i) => (
                    <option key={w} value={i + 1}>{w}</option>
                  ))}
                </select>
              )}
            </Field>
          </div>
          <label className="flex items-center gap-3">
            <input type="checkbox" name="notifyOnCharge" defaultChecked className="h-4 w-4 rounded border-slate-300 text-brand-500" />
            <span className="text-sm text-ink-soft">Notify me before each charge</span>
          </label>
        </div>
      )}

      {/* fee breakdown */}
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
          <span className="font-semibold text-ink">Total{recurring ? ` per ${interval === "MONTHLY" ? "month" : "week"}` : ""}</span>
          <span className="font-extrabold text-ink">{fmt(total)}</span>
        </div>
      </div>

      <SubmitButton pendingText={recurring ? "Setting up…" : "Sending gift…"} variant={insufficient ? "outline" : "primary"}>
        {recurring
          ? "Set up automatic giving"
          : insufficient
          ? "Top up wallet to give"
          : `Give ${amt > 0 ? fmt(amt) : ""}`}
      </SubmitButton>
    </form>
  );
}
