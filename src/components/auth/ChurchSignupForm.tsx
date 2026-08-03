"use client";

import { useFormState } from "react-dom";
import { signupAction } from "@/app/actions/auth";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";

/** Dedicated church registration. Detailed church info (logo, CAC, TIN) is
 *  captured afterwards in the church profile. */
export function ChurchSignupForm() {
  const [state, action] = useFormState(signupAction, undefined);

  return (
    <form action={action} className="space-y-4">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}

      <input type="hidden" name="role" value="CHURCH" />

      <Field label="Church name">
        <input name="churchName" required className={inputClass} placeholder="e.g. Grace Chapel International" />
      </Field>
      <Field label="Admin / pastor name">
        <input name="name" required className={inputClass} placeholder="Who manages this account?" />
      </Field>
      <Field label="Church email">
        <input name="email" type="email" autoComplete="email" required className={inputClass} placeholder="office@church.org" />
      </Field>
      <Field label="Password" hint="At least 8 characters">
        <input name="password" type="password" autoComplete="new-password" required className={inputClass} placeholder="••••••••" />
      </Field>

      <SubmitButton pendingText="Creating church account…">Register church</SubmitButton>
    </form>
  );
}
