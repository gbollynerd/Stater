"use client";

import { useFormState } from "react-dom";
import { fundWalletAction } from "@/app/actions/giving";
import { SubmitButton } from "@/components/SubmitButton";
import { inputClass } from "@/components/ui";

const QUICK = [5000, 10000, 20000, 50000];

export function FundForm() {
  const [state, action] = useFormState(fundWalletAction, undefined);

  return (
    <form action={action} className="space-y-4">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state?.ok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{state.ok}</p>
      ) : null}

      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-ink-faint">₦</span>
        <input
          name="amount"
          type="number"
          min="100"
          step="100"
          inputMode="numeric"
          required
          placeholder="0"
          className={`${inputClass} pl-9 text-2xl font-bold`}
        />
      </div>

      <div className="grid grid-cols-4 gap-2">
        {QUICK.map((amt) => (
          <button
            key={amt}
            type="submit"
            name="amount"
            value={amt}
            className="rounded-xl border border-slate-200 bg-white py-2 text-sm font-semibold text-ink-soft hover:border-brand-300 hover:text-brand-600"
          >
            ₦{amt / 1000}k
          </button>
        ))}
      </div>

      <SubmitButton pendingText="Adding money…">Add money</SubmitButton>
      <p className="text-center text-xs text-ink-faint">
        Payments are simulated in this demo — no real money moves.
      </p>
    </form>
  );
}
