"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

function str(v: FormDataEntryValue | null): string | null {
  const s = (v ?? "").toString().trim();
  return s.length ? s : null;
}

/** Completes member onboarding: saves preferences + profile in one submit. */
export async function completeOnboardingAction(formData: FormData) {
  const user = await requireUser();

  const preferredCurrency = str(formData.get("preferredCurrency")) ?? "NGN";
  const theme = formData.get("theme") === "DARK" ? "DARK" : "LIGHT";
  const notifyByEmail = formData.get("notifyByEmail") === "on";
  const notifyByPush = formData.get("notifyByPush") === "on";
  const homeChurchId = str(formData.get("homeChurchId"));

  const dob = str(formData.get("dateOfBirth"));
  const causes = formData.getAll("causes").map((c) => c.toString());
  const givingStyleRaw = str(formData.get("givingStyle"));
  const givingStyle = ["PLANNER", "STEADY", "SPONTANEOUS", "GENEROUS"].includes(givingStyleRaw ?? "")
    ? (givingStyleRaw as "PLANNER" | "STEADY" | "SPONTANEOUS" | "GENEROUS")
    : "UNSPECIFIED";

  const genderRaw = str(formData.get("gender"));
  const gender = ["MALE", "FEMALE", "OTHER"].includes(genderRaw ?? "")
    ? (genderRaw as "MALE" | "FEMALE" | "OTHER")
    : "UNSPECIFIED";
  const maritalRaw = str(formData.get("maritalStatus"));
  const maritalStatus = ["SINGLE", "MARRIED", "DIVORCED", "WIDOWED"].includes(maritalRaw ?? "")
    ? (maritalRaw as "SINGLE" | "MARRIED" | "DIVORCED" | "WIDOWED")
    : "UNSPECIFIED";

  const profileData = {
    phone: str(formData.get("phone")),
    gender,
    dateOfBirth: dob ? new Date(dob) : null,
    maritalStatus,
    occupation: str(formData.get("occupation")),
    country: str(formData.get("country")),
    region: str(formData.get("region")),
    city: str(formData.get("city")),
    address: str(formData.get("address")),
    postalCode: str(formData.get("postalCode")),
    religion: str(formData.get("religion")),
    denomination: str(formData.get("denomination")),
    churchRole: str(formData.get("churchRole")),
    givingStyle,
    causes,
  };

  await prisma.user.update({
    where: { id: user.id },
    data: {
      preferredCurrency,
      theme,
      notifyByEmail,
      notifyByPush,
      homeChurchId,
      onboardingComplete: true,
      profile: {
        upsert: { create: profileData as any, update: profileData as any },
      },
    },
  });

  // Optional card added during onboarding
  const last4 = str(formData.get("cardLast4"));
  if (last4 && /^\d{4}$/.test(last4)) {
    await prisma.paymentMethod.create({
      data: {
        userId: user.id,
        brand: str(formData.get("cardBrand")) ?? "Card",
        last4,
        isDefault: true,
      },
    });
  }

  redirect("/app/member");
}
