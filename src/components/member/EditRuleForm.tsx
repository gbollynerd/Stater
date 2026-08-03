"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { editRuleAction } from "@/app/actions/auto";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";
import { koboToCurrency } from "@/lib/money";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SYMBOL: Record<string, string> = { NGN: "₦", USD: "$", GBP: "£", EUR: "€", GHS: "₵", KES: "KSh" };

export function EditRuleForm({
  rule,
  currency = "NGN",
}: {
  rule: { id: string; amountKobo: number; interval: "MONTHLY" | "WEEKLY"; dayOfInterval: number; notifyOnCharge: boolean };
  currency?: string;
}) {
  const [open, setOpen] = useState(false);
  const [state, action] = useFormState(editRuleAction, undefined);
  const [interval, setInterval] = useState<"MONTHLY" | "WEEKLY">(rule.interval);
  const amountInCurrency = Math.round(koboToCurrency(rule.amountKobo, currency) * 100) / 100;

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-ink-soft hover:border-slate-300"
      >
        Edit
      </button>
    );
  }

  return (
    <form action={action} className="space-y-3 rounded-xl bg-slate-50 p-3">
      {state?.error ? <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-600">{state.error}</p> : null}
      {state?.ok ? <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs font-medium text-ink">{state.ok}</p> : null}

      <input type="hidden" name="id" value={rule.id} />
      <input type="hidden" name="interval" value={interval} />

      <Field label="Amount">
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-ink-faint">{SYMBOL[currency] ?? "₦"}</span>
          <input name="amount" type="number" min="1" defaultValue={amountInCurrency} className={`${inputClass} pl-8`} />
        </div>
      </Field>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Frequency">
          <select value={interval} onChange={(e) => setInterval(e.target.value as any)} className={inputClass}>
            <option value="MONTHLY">Monthly</option>
            <option value="WEEKLY">Weekly</option>
          </select>
        </Field>
        <Field label={interval === "MONTHLY" ? "Day of month" : "Day of week"}>
          {interval === "MONTHLY" ? (
            <select name="dayOfInterval" defaultValue={String(rule.dayOfInterval)} className={inputClass}>
              {Array.from({ length: 28 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          ) : (
            <select name="dayOfInterval" defaultValue={String(rule.dayOfInterval)} className={inputClass}>
              {WEEKDAYS.map((w, i) => (
                <option key={w} value={i + 1}>{w}</option>
              ))}
            </select>
          )}
        </Field>
      </div>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="notifyOnCharge" defaultChecked={rule.notifyOnCharge} className="h-4 w-4 rounded border-slate-300 text-brand-500" />
        <span className="text-xs text-ink-soft">Notify me before each charge</span>
      </label>
      <div className="flex gap-2">
        <button type="button" onClick={() => setOpen(false)} className="flex-1 rounded-lg border border-slate-200 py-2 text-xs font-semibold text-ink-soft">
          Close
        </button>
        <div className="flex-1">
          <SubmitButton pendingText="Saving…">Save</SubmitButton>
        </div>
      </div>
    </form>
  );
}
