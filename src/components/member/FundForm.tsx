"use client";

import { useFormState } from "react-dom";
import { fundWalletAction } from "@/app/actions/giving";
import { SubmitButton } from "@/components/SubmitButton";
import { inputClass } from "@/components/ui";

const QUICK: Record<string, number[]> = {
  NGN: [5000, 10000, 20000, 50000],
  USD: [10, 25, 50, 100],
  GBP: [10, 25, 50, 100],
  EUR: [10, 25, 50, 100],
  GHS: [50, 100, 200, 500],
  KES: [500, 1000, 2000, 5000],
};

const SYMBOL: Record<string, string> = { NGN: "₦", USD: "$", GBP: "£", EUR: "€", GHS: "₵", KES: "KSh" };

export function FundForm({ currency = "NGN" }: { currency?: string }) {
  const [state, action] = useFormState(fundWalletAction, undefined);
  const quick = QUICK[currency] ?? QUICK.NGN;
  const symbol = SYMBOL[currency] ?? "₦";

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="currency" value={currency} />
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state?.ok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-ink">{state.ok}</p>
      ) : null}

      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-ink-faint">{symbol}</span>
        <input
          name="amount"
          type="number"
          min="1"
          inputMode="decimal"
          required
          placeholder="0"
          className={`${inputClass} pl-10 text-2xl font-bold`}
        />
      </div>

      <div className="grid grid-cols-4 gap-2">
        {quick.map((amt) => (
          <button
            key={amt}
            type="submit"
            name="amount"
            value={amt}
            className="rounded-xl border border-slate-200 bg-white py-2 text-sm font-semibold text-ink-soft hover:border-brand-300 hover:text-ink"
          >
            {symbol}
            {amt >= 1000 ? `${amt / 1000}k` : amt}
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
