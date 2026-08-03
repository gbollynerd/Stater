"use client";

import { useFormState } from "react-dom";
import { requestPayoutAction } from "@/app/actions/church";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";

const NAIRA = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 });

export function PayoutForm({ availableKobo }: { availableKobo: number }) {
  const [state, action] = useFormState(requestPayoutAction, undefined);

  return (
    <form action={action} className="space-y-4">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state?.ok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{state.ok}</p>
      ) : null}

      <Field label="Amount" hint={`Available: ${NAIRA.format(availableKobo / 100)}`}>
        <div className="relative">
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-ink-faint">₦</span>
          <input name="amount" type="number" min="1" required className={`${inputClass} pl-9 text-xl font-bold`} placeholder="0" />
        </div>
      </Field>
      <Field label="Bank name">
        <input name="bankName" required className={inputClass} placeholder="e.g. GTBank" />
      </Field>
      <Field label="Account name">
        <input name="accountName" required className={inputClass} placeholder="Church account name" />
      </Field>
      <Field label="Account number">
        <input name="accountNumber" required inputMode="numeric" className={inputClass} placeholder="0123456789" />
      </Field>

      <SubmitButton pendingText="Sending payout…">Withdraw to bank</SubmitButton>
      <p className="text-center text-xs text-ink-faint">Transfers are simulated in this demo.</p>
    </form>
  );
}
