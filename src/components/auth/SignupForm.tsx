"use client";

import { useFormState } from "react-dom";
import { signupAction } from "@/app/actions/auth";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";

type ChurchOption = { id: string; name: string };

/** Member sign-up only. Churches register on /signup/church. */
export function SignupForm({ churches }: { churches: ChurchOption[] }) {
  const [state, action] = useFormState(signupAction, undefined);

  return (
    <form action={action} className="space-y-4">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}

      <input type="hidden" name="role" value="MEMBER" />

      <Field label="Full name">
        <input name="name" required className={inputClass} placeholder="Your name" />
      </Field>
      <Field label="Email">
        <input name="email" type="email" autoComplete="email" required className={inputClass} placeholder="you@email.com" />
      </Field>
      <Field label="Password" hint="At least 8 characters">
        <input name="password" type="password" autoComplete="new-password" required className={inputClass} placeholder="••••••••" />
      </Field>
      <Field label="Your church (optional)" hint="You can pick or change this later.">
        <select name="homeChurchId" className={inputClass} defaultValue="">
          <option value="">My church isn&apos;t listed</option>
          {churches.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </Field>

      <SubmitButton pendingText="Creating account…">Create account</SubmitButton>
    </form>
  );
}
