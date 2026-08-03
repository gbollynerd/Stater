"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { signupAction } from "@/app/actions/auth";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";

type ChurchOption = { id: string; name: string };

export function SignupForm({ churches }: { churches: ChurchOption[] }) {
  const [state, action] = useFormState(signupAction, undefined);
  const [role, setRole] = useState<"MEMBER" | "CHURCH">("MEMBER");

  return (
    <form action={action} className="space-y-4">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}

      <input type="hidden" name="role" value={role} />
      <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
        {(["MEMBER", "CHURCH"] as const).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRole(r)}
            className={`rounded-lg py-2.5 text-sm font-semibold transition-colors ${
              role === r ? "bg-white text-brand-700 shadow-sm" : "text-ink-soft"
            }`}
          >
            {r === "MEMBER" ? "I give (Member)" : "I receive (Church)"}
          </button>
        ))}
      </div>

      <Field label="Full name">
        <input name="name" required className={inputClass} placeholder={role === "CHURCH" ? "Pastor's name" : "Your name"} />
      </Field>
      <Field label="Email">
        <input name="email" type="email" autoComplete="email" required className={inputClass} placeholder="you@email.com" />
      </Field>
      <Field label="Password" hint="At least 8 characters">
        <input name="password" type="password" autoComplete="new-password" required className={inputClass} placeholder="••••••••" />
      </Field>

      {role === "CHURCH" ? (
        <Field label="Church name">
          <input name="churchName" className={inputClass} placeholder="e.g. Grace Chapel International" />
        </Field>
      ) : (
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
      )}

      <SubmitButton pendingText="Creating account…">Create account</SubmitButton>
    </form>
  );
}
