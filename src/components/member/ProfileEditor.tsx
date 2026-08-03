"use client";

import { useFormState } from "react-dom";
import { updateProfileAction } from "@/app/actions/profile";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";
import { CURRENCIES, GIVING_STYLES, GENDERS, MARITAL, titleCase } from "@/lib/constants";
import { CausesPicker } from "@/components/member/CausesPicker";
import { AvatarUpload } from "@/components/member/AvatarUpload";

type ChurchOption = { id: string; name: string };

export type ProfileInitial = {
  name: string;
  phone: string;
  gender: string;
  maritalStatus: string;
  dateOfBirth: string;
  occupation: string;
  country: string;
  region: string;
  city: string;
  address: string;
  postalCode: string;
  religion: string;
  denomination: string;
  churchRole: string;
  profileImageUrl: string;
  givingStyle: string;
  causes: string[];
  preferredCurrency: string;
  homeChurchId: string;
};

export function ProfileEditor({
  initial,
  churches,
  email,
}: {
  initial: ProfileInitial;
  churches: ChurchOption[];
  email?: string;
}) {
  const [state, action] = useFormState(updateProfileAction, undefined);

  return (
    <form action={action} className="space-y-4">
      {state?.error ? (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{state.error}</p>
      ) : null}
      {state?.ok ? (
        <p className="rounded-xl bg-brand-50 px-4 py-3 text-sm font-medium text-brand-700">{state.ok}</p>
      ) : null}

      <AvatarUpload name={initial.name} current={initial.profileImageUrl} />

      <Field label="Full name">
        <input name="name" defaultValue={initial.name} className={inputClass} />
      </Field>
      {email ? (
        <Field label="Email" hint="Contact support to change your email.">
          <input value={email} readOnly className={`${inputClass} bg-slate-50 text-ink-faint`} />
        </Field>
      ) : null}
      <Field label="Phone">
        <input name="phone" defaultValue={initial.phone} className={inputClass} />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Gender">
          <select name="gender" defaultValue={initial.gender || "UNSPECIFIED"} className={inputClass}>
            {GENDERS.map((g) => (
              <option key={g} value={g}>{titleCase(g)}</option>
            ))}
          </select>
        </Field>
        <Field label="Marital status">
          <select name="maritalStatus" defaultValue={initial.maritalStatus || "UNSPECIFIED"} className={inputClass}>
            {MARITAL.map((m) => (
              <option key={m} value={m}>{titleCase(m)}</option>
            ))}
          </select>
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Date of birth">
          <input name="dateOfBirth" type="date" defaultValue={initial.dateOfBirth} className={inputClass} />
        </Field>
        <Field label="Occupation">
          <input name="occupation" defaultValue={initial.occupation} className={inputClass} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Country">
          <input name="country" defaultValue={initial.country} className={inputClass} />
        </Field>
        <Field label="State / region">
          <input name="region" defaultValue={initial.region} className={inputClass} />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="City">
          <input name="city" defaultValue={initial.city} className={inputClass} />
        </Field>
        <Field label="Postal code">
          <input name="postalCode" defaultValue={initial.postalCode} className={inputClass} />
        </Field>
      </div>
      <Field label="Address">
        <input name="address" defaultValue={initial.address} className={inputClass} />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Religion">
          <input name="religion" defaultValue={initial.religion} className={inputClass} />
        </Field>
        <Field label="Denomination">
          <input name="denomination" defaultValue={initial.denomination} className={inputClass} />
        </Field>
      </div>
      <Field label="Home church">
        <select name="homeChurchId" defaultValue={initial.homeChurchId} className={inputClass}>
          <option value="">My church isn&apos;t listed</option>
          {churches.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
      </Field>
      <Field label="Your role in church">
        <input name="churchRole" defaultValue={initial.churchRole} className={inputClass} />
      </Field>

      <Field label="Preferred currency">
        <select name="preferredCurrency" defaultValue={initial.preferredCurrency} className={inputClass}>
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>{c.label} ({c.symbol})</option>
          ))}
        </select>
      </Field>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink-soft">Causes you care about</span>
        <CausesPicker initial={initial.causes} />
      </div>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink-soft">Giving style</span>
        <div className="grid grid-cols-2 gap-2">
          {GIVING_STYLES.map((s) => (
            <label key={s.value} className="cursor-pointer">
              <input type="radio" name="givingStyle" value={s.value} defaultChecked={initial.givingStyle === s.value} className="peer sr-only" />
              <div className="rounded-xl border border-slate-200 bg-white p-3 text-center text-sm font-semibold text-ink-soft peer-checked:border-brand-400 peer-checked:bg-brand-50 peer-checked:text-brand-700">
                {s.title}
              </div>
            </label>
          ))}
        </div>
      </div>

      <SubmitButton pendingText="Saving…">Save changes</SubmitButton>
    </form>
  );
}
