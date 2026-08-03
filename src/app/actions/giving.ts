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
import { toKobo, feeFor } from "@/lib/money";
import { paymentProvider, newReference } from "@/lib/payments/mock";
import { LedgerDirection } from "@prisma/client";

export type GiveState = { error?: string; ok?: string } | undefined;

/** Fund the member wallet — simulated external deposit via PaymentProvider. */
export async function fundWalletAction(_prev: GiveState, formData: FormData): Promise<GiveState> {
  const user = await requireUser();
  const amountNaira = Number(formData.get("amount"));
  if (!amountNaira || amountNaira <= 0) return { error: "Enter an amount to add." };
  if (amountNaira > 5_000_000) return { error: "For this demo, max top-up is ₦5,000,000." };

  const amount = toKobo(amountNaira);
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
  return { ok: `Added ${amountNaira.toLocaleString()} to your wallet.` };
}

const giveSchema = z.object({
  amount: z.coerce.number().positive("Enter an amount to give"),
  type: z.enum(["TITHE", "OFFERING", "PROJECT_DONATION"]),
  churchId: z.string().min(1),
  projectId: z.string().optional(),
  anonymous: z.string().optional(),
});

/** Give from wallet — internal balanced transfer (giver covers the fee). */
export async function giveAction(_prev: GiveState, formData: FormData): Promise<GiveState> {
  const user = await requireUser();
  const parsed = giveSchema.safeParse({
    amount: formData.get("amount"),
    type: formData.get("type"),
    churchId: formData.get("churchId"),
    projectId: formData.get("projectId") || undefined,
    anonymous: formData.get("anonymous") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const { type, churchId, projectId, anonymous } = parsed.data;
  const intended = toKobo(parsed.data.amount);
  const fee = feeFor(intended);
  const gross = intended + fee;

  const church = await prisma.church.findUnique({ where: { id: churchId } });
  if (!church) return { error: "Church not found." };

  const memberWallet = await getUserWallet(user.id);
  const balance = await walletBalance(memberWallet.id);
  if (balance < gross) {
    return { error: "Insufficient wallet balance. Top up your wallet first." };
  }

  const churchWallet = await getChurchWallet(churchId);
  const platformWallet = await getPlatformWallet();

  const txn = await prisma.transaction.create({
    data: {
      type,
      status: "SUCCESS",
      grossAmount: gross,
      intendedAmount: intended,
      feeAmount: fee,
      initiatorId: user.id,
      churchId,
      projectId: type === "PROJECT_DONATION" ? projectId : null,
      payPointType: type === "TITHE" ? "TITHE" : type === "OFFERING" ? "OFFERING" : null,
      isAnonymous: anonymous === "on",
      reference: newReference(type.toLowerCase()),
    },
  });

  await postEntries(txn.id, [
    { walletId: memberWallet.id, direction: LedgerDirection.DEBIT, amount: gross },
    { walletId: churchWallet.id, direction: LedgerDirection.CREDIT, amount: intended },
    { walletId: platformWallet.id, direction: LedgerDirection.CREDIT, amount: fee },
  ]);

  revalidatePath("/app/member");
  revalidatePath("/app/member/wallet");
  revalidatePath("/app/member/history");
  revalidatePath("/app/member/give");
  return { ok: "Gift sent. Thank you for giving." };
}
