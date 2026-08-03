"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { createProjectAction } from "@/app/actions/church";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";
import { IconPlus } from "@/components/icons";

export function CreateProjectForm() {
  const [open, setOpen] = useState(false);
  const [state, action] = useFormState(createProjectAction, undefined);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 px-4 py-3.5 text-sm font-semibold text-white shadow-pop hover:bg-brand-600"
      >
        <IconPlus width={18} height={18} /> Create a project
      </button>
    );
  }

  return (
    <form action={action} className="space-y-4 rounded-2xl bg-white p-5 shadow-card">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state?.ok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{state.ok}</p>
      ) : null}

      <Field label="Title">
        <input name="title" required className={inputClass} placeholder="e.g. New Auditorium Building" />
      </Field>
      <Field label="Description">
        <textarea name="description" rows={3} className={inputClass} placeholder="What is this project about?" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Category">
          <input name="category" className={inputClass} placeholder="Building" />
        </Field>
        <Field label="Goal (₦)" hint="Optional">
          <input name="goal" type="number" min="0" className={inputClass} placeholder="0" />
        </Field>
      </div>
      <Field label="Colour">
        <select name="colorSeed" className={inputClass} defaultValue="brand">
          <option value="brand">Green</option>
          <option value="coin">Gold</option>
          <option value="ink">Charcoal</option>
        </select>
      </Field>

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-ink-soft"
        >
          Cancel
        </button>
        <div className="flex-1">
          <SubmitButton pendingText="Creating…">Create</SubmitButton>
        </div>
      </div>
    </form>
  );
}
