"use client";

import { useFormState } from "react-dom";
import { updateChurchProfileAction } from "@/app/actions/church";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";

export type ChurchInitial = {
  name: string;
  tagline: string;
  watchword: string;
  denomination: string;
  city: string;
  colorSeed: string;
  logoUrl: string;
  coverImageUrl: string;
  galleryUrls: string;
  yearFounded: string;
  phone: string;
  email: string;
  address: string;
  website: string;
  cacNumber: string;
  tin: string;
};

export function ChurchProfileForm({ initial }: { initial: ChurchInitial }) {
  const [state, action] = useFormState(updateChurchProfileAction, undefined);

  return (
    <form action={action} className="space-y-5">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state?.ok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{state.ok}</p>
      ) : null}

      <div className="space-y-4 rounded-2xl bg-white p-5 shadow-card">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">Identity</h3>
        <Field label="Church name">
          <input name="name" defaultValue={initial.name} required className={inputClass} />
        </Field>
        <Field label="Tagline">
          <input name="tagline" defaultValue={initial.tagline} className={inputClass} placeholder="A home for every believer" />
        </Field>
        <Field label="Watchword / theme for the year">
          <input name="watchword" defaultValue={initial.watchword} className={inputClass} placeholder="The Year of Overflow" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Denomination">
            <input name="denomination" defaultValue={initial.denomination} className={inputClass} />
          </Field>
          <Field label="Year founded">
            <input name="yearFounded" type="number" defaultValue={initial.yearFounded} className={inputClass} placeholder="1998" />
          </Field>
        </div>
        <Field label="Brand colour">
          <select name="colorSeed" defaultValue={initial.colorSeed || "brand"} className={inputClass}>
            <option value="brand">Green</option>
            <option value="coin">Gold</option>
            <option value="ink">Charcoal</option>
          </select>
        </Field>
      </div>

      <div className="space-y-4 rounded-2xl bg-white p-5 shadow-card">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">Images</h3>
        <Field label="Logo URL" hint="Paste an image link. Real file upload uses a storage provider in production.">
          <input name="logoUrl" defaultValue={initial.logoUrl} className={inputClass} placeholder="https://…/logo.png" />
        </Field>
        <Field label="Cover / exterior photo URL">
          <input name="coverImageUrl" defaultValue={initial.coverImageUrl} className={inputClass} placeholder="https://…/building.jpg" />
        </Field>
        <Field label="Gallery URLs" hint="One per line, or comma-separated.">
          <textarea name="galleryUrls" defaultValue={initial.galleryUrls} rows={3} className={inputClass} placeholder="https://…/1.jpg" />
        </Field>
      </div>

      <div className="space-y-4 rounded-2xl bg-white p-5 shadow-card">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">Contact</h3>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Phone">
            <input name="phone" defaultValue={initial.phone} className={inputClass} />
          </Field>
          <Field label="City">
            <input name="city" defaultValue={initial.city} className={inputClass} />
          </Field>
        </div>
        <Field label="Email">
          <input name="email" type="email" defaultValue={initial.email} className={inputClass} />
        </Field>
        <Field label="Address">
          <input name="address" defaultValue={initial.address} className={inputClass} />
        </Field>
        <Field label="Website">
          <input name="website" defaultValue={initial.website} className={inputClass} placeholder="https://…" />
        </Field>
      </div>

      <div className="space-y-4 rounded-2xl bg-white p-5 shadow-card">
        <h3 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">Registration &amp; tax</h3>
        <Field label="Business / CAC registration number">
          <input name="cacNumber" defaultValue={initial.cacNumber} className={inputClass} placeholder="RC-000000" />
        </Field>
        <Field label="Tax identification number (TIN)">
          <input name="tin" defaultValue={initial.tin} className={inputClass} placeholder="TIN-0000000000" />
        </Field>
      </div>

      <SubmitButton pendingText="Saving…">Save church profile</SubmitButton>
    </form>
  );
}
