"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { addBankAccountAction, deleteBankAccountAction } from "@/app/actions/profile";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass, Pill } from "@/components/ui";
import { IconTrash, IconPlus } from "@/components/icons";

type Bank = { id: string; bankName: string; accountName: string; accountNumber: string; isDefault: boolean };

export function BankAccounts({ accounts }: { accounts: Bank[] }) {
  const [open, setOpen] = useState(false);
  const [state, action] = useFormState(addBankAccountAction, undefined);

  return (
    <div className="space-y-3">
      {accounts.length === 0 ? (
        <p className="text-sm text-ink-faint">No bank accounts yet.</p>
      ) : (
        accounts.map((b) => (
          <div key={b.id} className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-card">
            <div>
              <p className="text-sm font-semibold text-ink">
                {b.bankName} {b.isDefault ? <Pill tone="brand">Default</Pill> : null}
              </p>
              <p className="text-xs text-ink-faint">
                {b.accountName} · ••••{b.accountNumber.slice(-4)}
              </p>
            </div>
            <form action={deleteBankAccountAction}>
              <input type="hidden" name="id" value={b.id} />
              <button className="text-ink-faint hover:text-red-500" aria-label="Remove bank account">
                <IconTrash width={18} height={18} />
              </button>
            </form>
          </div>
        ))
      )}

      {open ? (
        <form action={action} className="space-y-3 rounded-2xl bg-white p-4 shadow-card">
          {state?.error ? <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p> : null}
          <Field label="Bank name">
            <input name="bankName" className={inputClass} placeholder="GTBank" />
          </Field>
          <Field label="Account name">
            <input name="accountName" className={inputClass} placeholder="Your name" />
          </Field>
          <Field label="Account number">
            <input name="accountNumber" inputMode="numeric" className={inputClass} placeholder="0123456789" />
          </Field>
          <div className="flex gap-3">
            <button type="button" onClick={() => setOpen(false)} className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-ink-soft">
              Cancel
            </button>
            <div className="flex-1">
              <SubmitButton pendingText="Adding…">Add account</SubmitButton>
            </div>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-3 text-sm font-semibold text-ink-soft hover:border-brand-300 hover:text-brand-600"
        >
          <IconPlus width={16} height={16} /> Add a bank account
        </button>
      )}
    </div>
  );
}
