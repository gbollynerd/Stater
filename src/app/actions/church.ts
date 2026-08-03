"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth";
import { getChurchWallet, walletBalance } from "@/lib/ledger";
import { toKobo } from "@/lib/money";
import { paymentProvider, newReference } from "@/lib/payments/mock";
import { LedgerDirection } from "@prisma/client";

export type ChurchState = { error?: string; ok?: string } | undefined;

async function myChurch(userId: string) {
  return prisma.church.findUnique({ where: { ownerUserId: userId } });
}

function s(v: FormDataEntryValue | null): string | null {
  const t = (v ?? "").toString().trim();
  return t.length ? t : null;
}

export async function updateChurchProfileAction(_prev: ChurchState, formData: FormData): Promise<ChurchState> {
  const user = await requireRole("CHURCH");
  const church = await myChurch(user.id);
  if (!church) return { error: "No church found for this account." };

  const name = s(formData.get("name"));
  if (!name) return { error: "Church name is required." };

  const yearRaw = s(formData.get("yearFounded"));
  const gallery = (s(formData.get("galleryUrls")) ?? "")
    .split(/[\n,]/)
    .map((u) => u.trim())
    .filter(Boolean);

  await prisma.church.update({
    where: { id: church.id },
    data: {
      name,
      tagline: s(formData.get("tagline")),
      watchword: s(formData.get("watchword")),
      denomination: s(formData.get("denomination")),
      city: s(formData.get("city")),
      colorSeed: s(formData.get("colorSeed")) ?? "brand",
      logoUrl: s(formData.get("logoUrl")),
      coverImageUrl: s(formData.get("coverImageUrl")),
      galleryUrls: gallery,
      yearFounded: yearRaw ? Number(yearRaw) : null,
      phone: s(formData.get("phone")),
      email: s(formData.get("email")),
      address: s(formData.get("address")),
      website: s(formData.get("website")),
      cacNumber: s(formData.get("cacNumber")),
      tin: s(formData.get("tin")),
    },
  });

  revalidatePath("/app/church");
  revalidatePath("/app/church/profile");
  return { ok: "Church profile updated." };
}

const projectSchema = z.object({
  title: z.string().min(3, "Give the project a title"),
  description: z.string().optional(),
  category: z.string().optional(),
  goal: z.coerce.number().nonnegative().optional(),
  colorSeed: z.enum(["brand", "coin", "ink"]).default("brand"),
});

export async function createProjectAction(_prev: ChurchState, formData: FormData): Promise<ChurchState> {
  const user = await requireRole("CHURCH");
  const church = await myChurch(user.id);
  if (!church) return { error: "No church found for this account." };

  const parsed = projectSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    category: formData.get("category") || undefined,
    goal: formData.get("goal") || undefined,
    colorSeed: (formData.get("colorSeed") as string) || "brand",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  // Human-readable, unique per-project paylink slug.
  const base = parsed.data.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  const slug = `${base || "project"}-${Math.random().toString(36).slice(2, 7)}`;

  await prisma.project.create({
    data: {
      churchId: church.id,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      goalAmount: parsed.data.goal ? toKobo(parsed.data.goal) : null,
      colorSeed: parsed.data.colorSeed,
      slug,
    },
  });

  revalidatePath("/app/church");
  revalidatePath("/app/church/projects");
  return { ok: "Project created." };
}

const updateProjectSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(3, "Give the project a title"),
  description: z.string().optional(),
  category: z.string().optional(),
  goal: z.coerce.number().nonnegative().optional(),
  deadline: z.string().optional(),
  colorSeed: z.enum(["brand", "coin", "ink", "blue", "rose", "lilac"]).default("brand"),
  status: z.enum(["ACTIVE", "PAUSED", "COMPLETED"]).default("ACTIVE"),
});

export async function updateProjectAction(_prev: ChurchState, formData: FormData): Promise<ChurchState> {
  const user = await requireRole("CHURCH");
  const church = await myChurch(user.id);
  if (!church) return { error: "No church found for this account." };

  const parsed = updateProjectSchema.safeParse({
    id: formData.get("id"),
    title: formData.get("title"),
    description: formData.get("description") || undefined,
    category: formData.get("category") || undefined,
    goal: formData.get("goal") || undefined,
    deadline: formData.get("deadline") || undefined,
    colorSeed: (formData.get("colorSeed") as string) || "brand",
    status: (formData.get("status") as string) || "ACTIVE",
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const project = await prisma.project.findUnique({ where: { id: parsed.data.id } });
  if (!project || project.churchId !== church.id) return { error: "Project not found." };

  await prisma.project.update({
    where: { id: parsed.data.id },
    data: {
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      category: parsed.data.category ?? null,
      goalAmount: parsed.data.goal ? toKobo(parsed.data.goal) : null,
      deadline: parsed.data.deadline ? new Date(parsed.data.deadline) : null,
      colorSeed: parsed.data.colorSeed,
      status: parsed.data.status,
    },
  });

  revalidatePath("/app/church/projects");
  revalidatePath(`/app/church/projects/${parsed.data.id}`);
  return { ok: "Project updated." };
}

export async function toggleProjectStatusAction(formData: FormData) {
  const user = await requireRole("CHURCH");
  const church = await myChurch(user.id);
  const projectId = String(formData.get("projectId"));
  const project = await prisma.project.findUnique({ where: { id: projectId } });
  if (!church || !project || project.churchId !== church.id) return;

  const next = project.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
  await prisma.project.update({ where: { id: projectId }, data: { status: next } });
  revalidatePath("/app/church/projects");
}

const payoutSchema = z.object({
  amount: z.coerce.number().positive("Enter an amount to withdraw"),
  bankName: z.string().min(2, "Enter the bank name"),
  accountName: z.string().min(2, "Enter the account name"),
  accountNumber: z.string().min(10, "Enter a valid account number"),
});

export async function requestPayoutAction(_prev: ChurchState, formData: FormData): Promise<ChurchState> {
  const user = await requireRole("CHURCH");
  const church = await myChurch(user.id);
  if (!church) return { error: "No church found for this account." };

  const parsed = payoutSchema.safeParse({
    amount: formData.get("amount"),
    bankName: formData.get("bankName"),
    accountName: formData.get("accountName"),
    accountNumber: formData.get("accountNumber"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const amount = toKobo(parsed.data.amount);
  const churchWallet = await getChurchWallet(church.id);
  const available = await walletBalance(churchWallet.id);
  if (amount > available) return { error: "Amount exceeds available balance." };

  // Simulate the provider transfer, then record the payout + ledger debit.
  const reference = newReference("payout");
  const transfer = await paymentProvider.initiateTransfer({
    amount,
    currency: "NGN",
    reference,
    bank: {
      code: "000",
      accountNumber: parsed.data.accountNumber,
      accountName: parsed.data.accountName,
    },
  });
  if (transfer.status !== "SUCCESS") return { error: "Transfer could not be completed." };

  await prisma.payout.create({
    data: {
      churchId: church.id,
      amount,
      status: "PAID",
      bankName: parsed.data.bankName,
      accountName: parsed.data.accountName,
      accountNumber: parsed.data.accountNumber,
    },
  });

  const txn = await prisma.transaction.create({
    data: {
      type: "PAYOUT",
      status: "SUCCESS",
      grossAmount: amount,
      intendedAmount: amount,
      churchId: church.id,
      reference,
    },
  });
  // Payout leaves to an external bank: single-sided debit on the church wallet.
  await prisma.ledgerEntry.create({
    data: { transactionId: txn.id, walletId: churchWallet.id, direction: LedgerDirection.DEBIT, amount },
  });

  revalidatePath("/app/church");
  revalidatePath("/app/church/payouts");
  return { ok: "Payout sent to your bank account." };
}
