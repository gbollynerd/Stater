"use client";

import { useFormState } from "react-dom";
import { updateNotificationsAction } from "@/app/actions/profile";
import { SubmitButton } from "@/components/SubmitButton";

export function NotificationsForm({ email, push }: { email: boolean; push: boolean }) {
  const [state, action] = useFormState(updateNotificationsAction, undefined);
  return (
    <form action={action} className="space-y-3">
      {state?.ok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{state.ok}</p>
      ) : null}
      <label className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-card">
        <input type="checkbox" name="notifyByEmail" defaultChecked={email} className="h-4 w-4 rounded border-slate-300 text-brand-500" />
        <span className="text-sm text-ink-soft">Email notifications</span>
      </label>
      <label className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-card">
        <input type="checkbox" name="notifyByPush" defaultChecked={push} className="h-4 w-4 rounded border-slate-300 text-brand-500" />
        <span className="text-sm text-ink-soft">Push notifications</span>
      </label>
      <SubmitButton pendingText="Saving…">Save preferences</SubmitButton>
    </form>
  );
}
