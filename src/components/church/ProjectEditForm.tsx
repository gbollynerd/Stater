"use client";

import { useFormState } from "react-dom";
import { updateProjectAction } from "@/app/actions/church";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";
import { PROJECT_CATEGORIES } from "@/lib/constants";

export type ProjectEditInitial = {
  id: string;
  title: string;
  description: string;
  category: string;
  goal: string;
  deadline: string;
  colorSeed: string;
  status: string;
};

export function ProjectEditForm({ initial }: { initial: ProjectEditInitial }) {
  const [state, action] = useFormState(updateProjectAction, undefined);

  return (
    <form action={action} className="space-y-4">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state?.ok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-ink">{state.ok}</p>
      ) : null}

      <input type="hidden" name="id" value={initial.id} />
      <Field label="Title">
        <input name="title" defaultValue={initial.title} required className={inputClass} />
      </Field>
      <Field label="Description">
        <textarea name="description" rows={4} defaultValue={initial.description} className={inputClass} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Category">
          <select name="category" defaultValue={initial.category} className={inputClass}>
            <option value="">None</option>
            {PROJECT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </Field>
        <Field label="Goal (₦)" hint="Optional">
          <input name="goal" type="number" min="0" defaultValue={initial.goal} className={inputClass} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Deadline" hint="Optional">
          <input name="deadline" type="date" defaultValue={initial.deadline} className={inputClass} />
        </Field>
        <Field label="Status">
          <select name="status" defaultValue={initial.status} className={inputClass}>
            <option value="ACTIVE">Active</option>
            <option value="PAUSED">Paused</option>
            <option value="COMPLETED">Completed</option>
          </select>
        </Field>
      </div>
      <Field label="Colour">
        <select name="colorSeed" defaultValue={initial.colorSeed} className={inputClass}>
          <option value="brand">Sage</option>
          <option value="coin">Gold</option>
          <option value="blue">Blue</option>
          <option value="rose">Rose</option>
          <option value="lilac">Lilac</option>
          <option value="ink">Charcoal</option>
        </select>
      </Field>

      <SubmitButton pendingText="Saving…">Save changes</SubmitButton>
    </form>
  );
}
