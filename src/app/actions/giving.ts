"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/auth";
import {
  getUserWallet,
  getChurchWallet,
  getPlatformWallet,
  walletBalance,
  postEntries,
} from "@/lib/ledger";
import { feeFor, currencyToKobo, formatMoney } from "@/lib/money";
import { paymentProvider, newReference } from "@/lib/payments/mock";
import { computeNextRun } from "@/lib/recurring";
import { LedgerDirection } from "@prisma/client";

export type GiveState = { error?: string; ok?: string } | undefined;

/** Fund the member wallet — simulated external deposit via PaymentProvider. */
export async function fundWalletAction(_prev: GiveState, formData: FormData): Promise<GiveState> {
  const user = await requireUser();
  const currency = (formData.get("currency")?.toString() || user.preferredCurrency || "NGN");
  const amountInput = Number(formData.get("amount"));
  if (!amountInput || amountInput <= 0) return { error: "Enter an amount to add." };

  // Convert the entered amount (in the user's currency) into NGN kobo (base).
  const amount = currencyToKobo(amountInput, currency);
  if (amount > 5_000_000_00n) return { error: "That top-up is too large for this demo." };

  const reference = newReference("dep");

  const charge = await paymentProvider.initiatePayment({
    amount,
    currency: "NGN",
    email: user.email,
    reference,
  });
  if (charge.status !== "SUCCESS") return { error: "Payment could not be completed." };

  const wallet = await getUserWallet(user.id);
  const txn = await prisma.transaction.create({
    data: {
      type: "DEPOSIT",
      status: "SUCCESS",
      grossAmount: amount,
      intendedAmount: amount,
      feeAmount: 0n,
      initiatorId: user.id,
      reference,
    },
  });
  // A deposit is money entering from external rails: single-sided credit.
  await prisma.ledgerEntry.create({
    data: { transactionId: txn.id, walletId: wallet.id, direction: LedgerDirection.CREDIT, amount },
  });

  revalidatePath("/app/member");
  revalidatePath("/app/member/wallet");
  return { ok: `Added ${formatMoney(amount, currency)} to your wallet.` };
}

const giveSchema = z.object({
  amount: z.coerce.number().positive("Enter an amount to give"),
  type: z.enum(["TITHE", "OFFERING", "PROJECT_DONATION"]),
  churchId: z.string().min(1),
  projectId: z.string().optional(),
  anonymous: z.string().optional(),
  fundingSource: z.enum(["WALLET", "PAYMENT_METHOD"]).default("WALLET"),
  paymentMethodId: z.string().optional(),
  recurring: z.string().optional(),
  interval: z.enum(["WEEKLY", "MONTHLY"]).optional(),
  dayOfInterval: z.coerce.number().int().min(1).max(28).optional(),
  notifyOnCharge: z.string().optional(),
});

/**
 * Handle a gift. Supports:
 *  - one-off from wallet (balanced internal transfer),
 *  - one-off from a saved card (simulated external charge),
 *  - "make automatic" → creates a recurring GivingRule instead of charging now.
 * Giver covers the fee in all cases.
 */
export async function giveAction(_prev: GiveState, formData: FormData): Promise<GiveState> {
  const user = await requireUser();
  const parsed = giveSchema.safeParse({
    amount: formData.get("amount"),
    type: formData.get("type"),
    churchId: formData.get("churchId"),
    projectId: formData.get("projectId") || undefined,
    anonymous: formData.get("anonymous") || undefined,
    fundingSource: formData.get("fundingSource") || "WALLET",
    paymentMethodId: formData.get("paymentMethodId") || undefined,
    recurring: formData.get("recurring") || undefined,
    interval: formData.get("interval") || undefined,
    dayOfInterval: formData.get("dayOfInterval") || undefined,
    notifyOnCharge: formData.get("notifyOnCharge") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const d = parsed.data;

  const currency = formData.get("currency")?.toString() || user.preferredCurrency || "NGN";
  const intended = currencyToKobo(d.amount, currency);
  const fee = feeFor(intended);
  const gross = intended + fee;

  const church = await prisma.church.findUnique({ where: { id: d.churchId } });
  if (!church) return { error: "Church not found." };
  if (d.type === "PROJECT_DONATION" && !d.projectId) return { error: "Choose a project to give to." };

  if (d.fundingSource === "PAYMENT_METHOD") {
    if (!d.paymentMethodId) return { error: "Choose a card, or pay from your wallet." };
    const pm = await prisma.paymentMethod.findFirst({ where: { id: d.paymentMethodId, userId: user.id } });
    if (!pm) return { error: "That card was not found." };
  }

  const projectId = d.type === "PROJECT_DONATION" ? d.projectId ?? null : null;
  const payPoint = d.type === "TITHE" ? "TITHE" : d.type === "OFFERING" ? "OFFERING" : null;

  // --- Recurring: set up an automatic rule (no charge now) ---
  if (d.recurring === "on") {
    const interval = d.interval ?? "MONTHLY";
    const day = d.dayOfInterval ?? 1;
    await prisma.givingRule.create({
      data: {
        userId: user.id,
        churchId: d.churchId,
        projectId,
        type: d.type === "PROJECT_DONATION" ? "PROJECT" : d.type,
        amount: intended,
        currency: "NGN",
        interval,
        dayOfInterval: day,
        fundingSource: d.fundingSource,
        paymentMethodId: d.fundingSource === "PAYMENT_METHOD" ? d.paymentMethodId : null,
        notifyOnCharge: d.notifyOnCharge === "on",
        status: "ACTIVE",
        nextRunAt: computeNextRun(interval, day),
      },
    });
    revalidatePath("/app/member/wallet");
    revalidatePath("/app/member/auto");
    return { ok: "Automatic giving set up. Manage it under Wallet." };
  }

  const churchWallet = await getChurchWallet(d.churchId);
  const platformWallet = await getPlatformWallet();

  const txnData = {
    type: d.type,
    status: "SUCCESS" as const,
    grossAmount: gross,
    intendedAmount: intended,
    feeAmount: fee,
    initiatorId: user.id,
    churchId: d.churchId,
    projectId,
    payPointType: payPoint,
    isAnonymous: d.anonymous === "on",
  };

  if (d.fundingSource === "WALLET") {
    const memberWallet = await getUserWallet(user.id);
    const balance = await walletBalance(memberWallet.id);
    if (balance < gross) return { error: "Insufficient wallet balance. Top up your wallet first." };

    const txn = await prisma.transaction.create({ data: { ...txnData, reference: newReference(d.type.toLowerCase()) } });
    await postEntries(txn.id, [
      { walletId: memberWallet.id, direction: LedgerDirection.DEBIT, amount: gross },
      { walletId: churchWallet.id, direction: LedgerDirection.CREDIT, amount: intended },
      { walletId: platformWallet.id, direction: LedgerDirection.CREDIT, amount: fee },
    ]);
  } else {
    // Card: simulate an external charge, then credit church + platform fee.
    const reference = newReference(d.type.toLowerCase());
    const charge = await paymentProvider.initiatePayment({ amount: gross, currency: "NGN", email: user.email, reference });
    if (charge.status !== "SUCCESS") return { error: "Payment could not be completed." };

    const txn = await prisma.transaction.create({ data: { ...txnData, reference } });
    await prisma.ledgerEntry.createMany({
      data: [
        { transactionId: txn.id, walletId: churchWallet.id, direction: LedgerDirection.CREDIT, amount: intended },
        { transactionId: txn.id, walletId: platformWallet.id, direction: LedgerDirection.CREDIT, amount: fee },
      ],
    });
  }

  revalidatePath("/app/member");
  revalidatePath("/app/member/wallet");
  revalidatePath("/app/member/history");
  revalidatePath("/app/member/give");
  return { ok: "Gift sent. Thank you for giving." };
}
