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

  await prisma.project.create({
    data: {
      churchId: church.id,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      goalAmount: parsed.data.goal ? toKobo(parsed.data.goal) : null,
      colorSeed: parsed.data.colorSeed,
    },
  });

  revalidatePath("/app/church");
  revalidatePath("/app/church/projects");
  return { ok: "Project created." };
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
