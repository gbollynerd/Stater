"use client";

import { useState } from "react";
import { completeOnboardingAction } from "@/app/actions/onboarding";
import { SubmitButton } from "@/components/SubmitButton";
import { Field, inputClass } from "@/components/ui";
import { CURRENCIES, GIVING_STYLES, GENDERS, MARITAL, titleCase } from "@/lib/constants";
import { CausesPicker } from "@/components/member/CausesPicker";

type ChurchOption = { id: string; name: string };

const STEPS = ["You", "Location", "Faith", "Causes", "Style", "Preferences", "Payment"];

export function OnboardingWizard({
  churches,
  defaultChurchId,
  name,
}: {
  churches: ChurchOption[];
  defaultChurchId: string | null;
  name: string;
}) {
  const [step, setStep] = useState(0);
  const last = STEPS.length - 1;
  const pct = Math.round(((step + 1) / STEPS.length) * 100);

  const show = (i: number) => (step === i ? "block" : "hidden");

  return (
    <form action={completeOnboardingAction} className="flex min-h-[70vh] flex-col">
      {/* progress */}
      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-semibold text-ink">{STEPS[step]}</span>
          <span className="text-xs text-ink-faint">
            Step {step + 1} of {STEPS.length}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-brand-100">
          <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="flex-1">
        {/* 0 — Personal */}
        <section className={`space-y-4 ${show(0)}`}>
          <h2 className="text-xl font-extrabold tracking-tight text-ink">Hi {name.split(" ")[0]}, tell us about you</h2>
          <Field label="Phone number">
            <input name="phone" className={inputClass} placeholder="+234…" />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Gender">
              <select name="gender" className={inputClass} defaultValue="UNSPECIFIED">
                {GENDERS.map((g) => (
                  <option key={g} value={g}>
                    {titleCase(g)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Marital status">
              <select name="maritalStatus" className={inputClass} defaultValue="UNSPECIFIED">
                {MARITAL.map((m) => (
                  <option key={m} value={m}>
                    {titleCase(m)}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date of birth">
              <input name="dateOfBirth" type="date" className={inputClass} />
            </Field>
            <Field label="Occupation">
              <input name="occupation" className={inputClass} placeholder="What you do" />
            </Field>
          </div>
        </section>

        {/* 1 — Location */}
        <section className={`space-y-4 ${show(1)}`}>
          <h2 className="text-xl font-extrabold tracking-tight text-ink">Where are you based?</h2>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Country">
              <input name="country" className={inputClass} placeholder="Nigeria" />
            </Field>
            <Field label="State / region">
              <input name="region" className={inputClass} placeholder="Lagos" />
            </Field>
          </div>
          <Field label="City">
            <input name="city" className={inputClass} placeholder="Lagos" />
          </Field>
          <Field label="Address">
            <input name="address" className={inputClass} placeholder="Street address" />
          </Field>
          <Field label="Postal code">
            <input name="postalCode" className={inputClass} placeholder="100001" />
          </Field>
        </section>

        {/* 2 — Faith & church */}
        <section className={`space-y-4 ${show(2)}`}>
          <h2 className="text-xl font-extrabold tracking-tight text-ink">Your faith &amp; church</h2>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Religion">
              <input name="religion" className={inputClass} placeholder="Christianity" defaultValue="Christianity" />
            </Field>
            <Field label="Denomination">
              <input name="denomination" className={inputClass} placeholder="Pentecostal" />
            </Field>
          </div>
          <Field label="Your church" hint="Pick your home church, or leave blank.">
            <select name="homeChurchId" className={inputClass} defaultValue={defaultChurchId ?? ""}>
              <option value="">My church isn&apos;t listed</option>
              {churches.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Your role in church (optional)">
            <input name="churchRole" className={inputClass} placeholder="e.g. Usher, Choir, Member" />
          </Field>
        </section>

        {/* 3 — Causes */}
        <section className={`space-y-4 ${show(3)}`}>
          <h2 className="text-xl font-extrabold tracking-tight text-ink">What are you drawn to give to?</h2>
          <p className="text-sm text-ink-soft">Pick up to three — we&apos;ll surface matching projects.</p>
          <CausesPicker />
        </section>

        {/* 4 — Giving style */}
        <section className={`space-y-4 ${show(4)}`}>
          <h2 className="text-xl font-extrabold tracking-tight text-ink">How do you like to give?</h2>
          <div className="space-y-3">
            {GIVING_STYLES.map((s, i) => (
              <label key={s.value} className="block cursor-pointer">
                <input type="radio" name="givingStyle" value={s.value} defaultChecked={i === 0} className="peer sr-only" />
                <div className="rounded-2xl border border-slate-200 bg-white p-4 peer-checked:border-brand-400 peer-checked:bg-brand-50">
                  <p className="text-sm font-bold text-ink">{s.title}</p>
                  <p className="mt-0.5 text-sm text-ink-soft">{s.blurb}</p>
                </div>
              </label>
            ))}
          </div>
        </section>

        {/* 5 — Preferences */}
        <section className={`space-y-5 ${show(5)}`}>
          <h2 className="text-xl font-extrabold tracking-tight text-ink">Preferences</h2>
          <Field label="Preferred currency">
            <select name="preferredCurrency" className={inputClass} defaultValue="NGN">
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label} ({c.symbol})
                </option>
              ))}
            </select>
          </Field>

          <div>
            <span className="mb-1.5 block text-sm font-medium text-ink-soft">Appearance</span>
            <div className="grid grid-cols-2 gap-3">
              {[
                { v: "LIGHT", label: "Light" },
                { v: "DARK", label: "Dark" },
              ].map((t, i) => (
                <label key={t.v} className="cursor-pointer">
                  <input type="radio" name="theme" value={t.v} defaultChecked={i === 0} className="peer sr-only" />
                  <div className="rounded-xl border border-slate-200 bg-white py-3 text-center text-sm font-semibold text-ink-soft peer-checked:border-brand-400 peer-checked:bg-brand-50 peer-checked:text-brand-700">
                    {t.label}
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-ink-soft">Notifications</span>
            <label className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-card">
              <input type="checkbox" name="notifyByEmail" defaultChecked className="h-4 w-4 rounded border-slate-300 text-brand-500" />
              <span className="text-sm text-ink-soft">Email notifications</span>
            </label>
            <label className="flex items-center gap-3 rounded-xl bg-white px-4 py-3 shadow-card">
              <input type="checkbox" name="notifyByPush" defaultChecked className="h-4 w-4 rounded border-slate-300 text-brand-500" />
              <span className="text-sm text-ink-soft">Push notifications</span>
            </label>
          </div>
        </section>

        {/* 6 — Payment */}
        <section className={`space-y-4 ${show(6)}`}>
          <h2 className="text-xl font-extrabold tracking-tight text-ink">Add a card (optional)</h2>
          <p className="text-sm text-ink-soft">You can use your wallet instead and add this later. Demo only — no real card is charged.</p>
          <Field label="Card brand">
            <select name="cardBrand" className={inputClass} defaultValue="Visa">
              <option>Visa</option>
              <option>Mastercard</option>
              <option>Verve</option>
            </select>
          </Field>
          <Field label="Last 4 digits" hint="Just the last four, for display.">
            <input name="cardLast4" inputMode="numeric" maxLength={4} className={inputClass} placeholder="4242" />
          </Field>
        </section>
      </div>

      {/* nav */}
      <div className="mt-8 flex gap-3">
        {step > 0 && (
          <button
            type="button"
            onClick={() => setStep((s) => s - 1)}
            className="flex-1 rounded-xl border border-slate-200 py-3.5 text-sm font-semibold text-ink-soft"
          >
            Back
          </button>
        )}
        {step < last ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="flex-1 rounded-xl bg-brand-500 py-3.5 text-sm font-semibold text-white shadow-pop hover:bg-brand-600"
          >
            Continue
          </button>
        ) : (
          <div className="flex-1">
            <SubmitButton pendingText="Finishing…">Finish setup</SubmitButton>
          </div>
        )}
      </div>

      {step < last && (
        <button
          type="button"
          onClick={() => setStep(last)}
          className="mt-3 text-center text-sm font-medium text-ink-faint"
        >
          Skip for now
        </button>
      )}
    </form>
  );
}
