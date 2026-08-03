"use client";

import { useFormState } from "react-dom";
import { changePasswordAction } from "@/app/actions/profile";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";

export function ChangePasswordForm() {
  const [state, action] = useFormState(changePasswordAction, undefined);
  return (
    <form action={action} className="space-y-4">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state?.ok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-ink">{state.ok}</p>
      ) : null}
      <Field label="Current password">
        <input name="current" type="password" autoComplete="current-password" required className={inputClass} placeholder="••••••••" />
      </Field>
      <Field label="New password" hint="At least 8 characters">
        <input name="next" type="password" autoComplete="new-password" required className={inputClass} placeholder="••••••••" />
      </Field>
      <SubmitButton pendingText="Updating…">Update password</SubmitButton>
    </form>
  );
}
