"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";

export type ProfileState = { error?: string; ok?: string } | undefined;

export async function changePasswordAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await requireUser();
  const current = (formData.get("current") ?? "").toString();
  const next = (formData.get("next") ?? "").toString();
  if (next.length < 8) return { error: "New password must be at least 8 characters." };

  const ok = await bcrypt.compare(current, user.passwordHash);
  if (!ok) return { error: "Your current password is incorrect." };

  const passwordHash = await bcrypt.hash(next, 10);
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
  return { ok: "Password updated." };
}

function str(v: FormDataEntryValue | null): string | null {
  const s = (v ?? "").toString().trim();
  return s.length ? s : null;
}

export async function updateProfileAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await requireUser();

  const name = str(formData.get("name"));
  const preferredCurrency = str(formData.get("preferredCurrency")) ?? user.preferredCurrency;
  const homeChurchId = str(formData.get("homeChurchId"));
  const causes = formData.getAll("causes").map((c) => c.toString());
  const dob = str(formData.get("dateOfBirth"));

  const genderRaw = str(formData.get("gender"));
  const gender = ["MALE", "FEMALE", "OTHER"].includes(genderRaw ?? "") ? (genderRaw as any) : "UNSPECIFIED";
  const maritalRaw = str(formData.get("maritalStatus"));
  const maritalStatus = ["SINGLE", "MARRIED", "DIVORCED", "WIDOWED"].includes(maritalRaw ?? "") ? (maritalRaw as any) : "UNSPECIFIED";
  const styleRaw = str(formData.get("givingStyle"));
  const givingStyle = ["PLANNER", "STEADY", "SPONTANEOUS", "GENEROUS"].includes(styleRaw ?? "") ? (styleRaw as any) : "UNSPECIFIED";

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
    profileImageUrl: str(formData.get("profileImageUrl")),
    givingStyle,
    causes,
  };

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: name ?? user.name,
      preferredCurrency,
      homeChurchId,
      profile: { upsert: { create: profileData as any, update: profileData as any } },
    },
  });

  revalidatePath("/app/member/profile");
  revalidatePath("/app/member");
  return { ok: "Profile updated." };
}

export async function updateNotificationsAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await requireUser();
  await prisma.user.update({
    where: { id: user.id },
    data: {
      notifyByEmail: formData.get("notifyByEmail") === "on",
      notifyByPush: formData.get("notifyByPush") === "on",
    },
  });
  revalidatePath("/app/member/profile");
  return { ok: "Notification preferences saved." };
}

export async function setThemeAction(theme: "LIGHT" | "DARK") {
  const user = await requireUser();
  await prisma.user.update({ where: { id: user.id }, data: { theme } });
  revalidatePath("/", "layout");
}

export async function addPaymentMethodAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await requireUser();
  const last4 = str(formData.get("last4"));
  if (!last4 || !/^\d{4}$/.test(last4)) return { error: "Enter the last 4 digits of the card." };
  const existing = await prisma.paymentMethod.count({ where: { userId: user.id } });
  await prisma.paymentMethod.create({
    data: {
      userId: user.id,
      brand: str(formData.get("brand")) ?? "Card",
      last4,
      expMonth: Number(formData.get("expMonth")) || null,
      expYear: Number(formData.get("expYear")) || null,
      isDefault: existing === 0,
    },
  });
  revalidatePath("/app/member/profile");
  return { ok: "Card added." };
}

export async function deletePaymentMethodAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id"));
  const pm = await prisma.paymentMethod.findUnique({ where: { id } });
  if (pm && pm.userId === user.id) await prisma.paymentMethod.delete({ where: { id } });
  revalidatePath("/app/member/profile");
}

export async function addBankAccountAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await requireUser();
  const bankName = str(formData.get("bankName"));
  const accountName = str(formData.get("accountName"));
  const accountNumber = str(formData.get("accountNumber"));
  if (!bankName || !accountName || !accountNumber) return { error: "Fill in all bank fields." };
  const existing = await prisma.bankAccount.count({ where: { userId: user.id } });
  await prisma.bankAccount.create({
    data: { userId: user.id, bankName, accountName, accountNumber, isDefault: existing === 0 },
  });
  revalidatePath("/app/member/profile");
  return { ok: "Bank account added." };
}

export async function deleteBankAccountAction(formData: FormData) {
  const user = await requireUser();
  const id = String(formData.get("id"));
  const ba = await prisma.bankAccount.findUnique({ where: { id } });
  if (ba && ba.userId === user.id) await prisma.bankAccount.delete({ where: { id } });
  revalidatePath("/app/member/profile");
}
