"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { createRuleAction } from "@/app/actions/auto";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";
import { IconPlus } from "@/components/icons";

type ChurchOption = { id: string; name: string };
type Method = { id: string; brand: string | null; last4: string };

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SYMBOL: Record<string, string> = { NGN: "₦", USD: "$", GBP: "£", EUR: "€", GHS: "₵", KES: "KSh" };

export function AutoRuleForm({
  churches,
  homeChurchId,
  methods,
  currency = "NGN",
}: {
  churches: ChurchOption[];
  homeChurchId: string | null;
  methods: Method[];
  currency?: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useFormState(createRuleAction, undefined);
  const [type, setType] = useState<"TITHE" | "OFFERING">("TITHE");
  const [interval, setInterval] = useState<"MONTHLY" | "WEEKLY">("MONTHLY");
  const [source, setSource] = useState<"WALLET" | "PAYMENT_METHOD">("WALLET");

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-3.5 text-sm font-semibold text-white shadow-pop hover:bg-brand-600"
      >
        <IconPlus width={18} height={18} /> Set up automatic giving
      </button>
    );
  }

  return (
    <form action={action} className="space-y-4 rounded-2xl bg-white p-5 shadow-card">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state?.ok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{state.ok}</p>
      ) : null}

      <input type="hidden" name="type" value={type} />
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
        {(["TITHE", "OFFERING"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setType(t)}
            className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
              type === t ? "bg-white text-brand-700 shadow-sm" : "text-ink-soft"
            }`}
          >
            {t === "TITHE" ? "Tithe" : "Offering"}
          </button>
        ))}
      </div>

      <Field label="Church">
        <select name="churchId" defaultValue={homeChurchId ?? churches[0]?.id ?? ""} className={inputClass}>
          {churches.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </Field>

      <Field label="Amount">
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-ink-faint">{SYMBOL[currency] ?? "₦"}</span>
          <input name="amount" type="number" min="1" required className={`${inputClass} pl-10 text-xl font-bold`} placeholder="0" />
        </div>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Frequency">
          <select name="interval" value={interval} onChange={(e) => setInterval(e.target.value as any)} className={inputClass}>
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

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink-soft">Take payment from</span>
        <input type="hidden" name="fundingSource" value={source} />
        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
          {([
            ["WALLET", "My wallet"],
            ["PAYMENT_METHOD", "My card"],
          ] as const).map(([v, label]) => (
            <button
              key={v}
              type="button"
              onClick={() => setSource(v)}
              disabled={v === "PAYMENT_METHOD" && methods.length === 0}
              className={`rounded-lg py-2.5 text-sm font-semibold transition-colors disabled:opacity-40 ${
                source === v ? "bg-white text-brand-700 shadow-sm" : "text-ink-soft"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {source === "PAYMENT_METHOD" && (
          <div className="mt-3">
            {methods.length === 0 ? (
              <p className="text-xs text-ink-faint">Add a card in your profile to use this option.</p>
            ) : (
              <select name="paymentMethodId" className={inputClass} defaultValue={methods[0].id}>
                {methods.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.brand ?? "Card"} •••• {m.last4}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>

      <label className="flex items-center gap-3 rounded-xl bg-slate-50 px-4 py-3">
        <input type="checkbox" name="notifyOnCharge" defaultChecked className="h-4 w-4 rounded border-slate-300 text-brand-500" />
        <span className="text-sm text-ink-soft">Notify me before each charge</span>
      </label>

      <div className="flex gap-3">
        <button type="button" onClick={() => setOpen(false)} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-ink-soft">
          Cancel
        </button>
        <div className="flex-1">
          <SubmitButton pendingText="Saving…">Create</SubmitButton>
        </div>
      </div>
    </form>
  );
}
