"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { addPaymentMethodAction, deletePaymentMethodAction } from "@/app/actions/profile";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass, Pill } from "@/components/ui";
import { IconTrash, IconPlus } from "@/components/icons";

type Method = { id: string; brand: string | null; last4: string; expMonth: number | null; expYear: number | null; isDefault: boolean };

export function PaymentMethods({ methods }: { methods: Method[] }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useFormState(addPaymentMethodAction, undefined);

  return (
    <div className="space-y-3">
      {methods.length === 0 ? (
        <p className="text-sm text-ink-faint">No cards saved yet.</p>
      ) : (
        methods.map((m) => (
          <div key={m.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-card">
            <div>
              <p className="text-sm font-semibold text-ink">
                {m.brand ?? "Card"} •••• {m.last4} {m.isDefault ? <Pill tone="brand">Default</Pill> : null}
              </p>
              {m.expMonth ? <p className="text-xs text-ink-faint">Expires {m.expMonth}/{m.expYear}</p> : null}
            </div>
            <form action={deletePaymentMethodAction}>
              <input type="hidden" name="id" value={m.id} />
              <button className="text-ink-faint hover:text-red-500" aria-label="Remove card">
                <IconTrash width={18} height={18} />
              </button>
            </form>
          </div>
        ))
      )}

      {open ? (
        <form action={action} className="space-y-3 rounded-2xl bg-white p-4 shadow-card">
          {state?.error ? <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p> : null}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Brand">
              <select name="brand" className={inputClass} defaultValue="Visa">
                <option>Visa</option>
                <option>Mastercard</option>
                <option>Verve</option>
              </select>
            </Field>
            <Field label="Last 4">
              <input name="last4" inputMode="numeric" maxLength={4} className={inputClass} placeholder="4242" />
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Exp month">
              <input name="expMonth" type="number" min="1" max="12" className={inputClass} placeholder="08" />
            </Field>
            <Field label="Exp year">
              <input name="expYear" type="number" min="24" max="40" className={inputClass} placeholder="29" />
            </Field>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => setOpen(false)} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-ink-soft">
              Cancel
            </button>
            <div className="flex-1">
              <SubmitButton pendingText="Adding…">Add card</SubmitButton>
            </div>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-3 text-sm font-semibold text-ink-soft hover:border-brand-300 hover:text-brand-600"
        >
          <IconPlus width={16} height={16} /> Add a card
        </button>
      )}
    </div>
  );
}
