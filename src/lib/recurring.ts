import "server-only";
import { prisma } from "./prisma";
import { feeFor } from "./money";
import {
  getUserWallet,
  getChurchWallet,
  getPlatformWallet,
  walletBalance,
  postEntries,
} from "./ledger";
import { paymentProvider, newReference } from "./payments/mock";
import { LedgerDirection } from "@prisma/client";
import type { GivingRule } from "@prisma/client";

/** Next run date from a given point, based on interval + day. */
export function computeNextRun(
  interval: "WEEKLY" | "MONTHLY",
  day: number,
  from: Date = new Date()
): Date {
  const d = new Date(from);
  if (interval === "WEEKLY") {
    // day = 1 (Mon) .. 7 (Sun); advance to the next such weekday (at least +1 day)
    const target = ((day % 7) + 7) % 7; // 0..6 with 7->0(Sun)
    d.setDate(d.getDate() + 1);
    while (d.getDay() !== target) d.setDate(d.getDate() + 1);
    return d;
  }
  // MONTHLY: the given day of next month (clamped to 1..28)
  const dom = Math.min(Math.max(day, 1), 28);
  d.setMonth(d.getMonth() + 1, dom);
  return d;
}

export type ChargeOutcome = "charged" | "skipped_insufficient" | "failed";

/**
 * Charge a single rule now. Writes a real transaction + ledger entries and
 * advances nextRunAt. Wallet source posts a balanced transfer; card source
 * brings money in from external rails (single-sided credits, like a deposit).
 */
export async function chargeRule(rule: GivingRule): Promise<ChargeOutcome> {
  const intended = rule.amount;
  const fee = feeFor(intended);
  const gross = intended + fee;

  const churchWallet = await getChurchWallet(rule.churchId, rule.currency);
  const platformWallet = await getPlatformWallet(rule.currency);
  const isProject = rule.type === "PROJECT";
  const txnType = (isProject ? "PROJECT_DONATION" : rule.type) as any; // -> TxnType
  const payPoint = (isProject ? null : rule.type) as any; // -> PayPointType | null

  const advance = async () => {
    await prisma.givingRule.update({
      where: { id: rule.id },
      data: { lastRunAt: new Date(), nextRunAt: computeNextRun(rule.interval, rule.dayOfInterval) },
    });
  };

  if (rule.fundingSource === "WALLET") {
    const memberWallet = await getUserWallet(rule.userId, rule.currency);
    const balance = await walletBalance(memberWallet.id);
    if (balance < gross) return "skipped_insufficient";

    const txn = await prisma.transaction.create({
      data: {
        type: txnType,
        status: "SUCCESS",
        currency: rule.currency,
        grossAmount: gross,
        intendedAmount: intended,
        feeAmount: fee,
        initiatorId: rule.userId,
        churchId: rule.churchId,
        projectId: rule.projectId,
        payPointType: payPoint,
        givingRuleId: rule.id,
        isAutomatic: true,
        reference: newReference(`auto_${rule.type.toLowerCase()}`),
      },
    });
    await postEntries(txn.id, [
      { walletId: memberWallet.id, direction: LedgerDirection.DEBIT, amount: gross },
      { walletId: churchWallet.id, direction: LedgerDirection.CREDIT, amount: intended },
      { walletId: platformWallet.id, direction: LedgerDirection.CREDIT, amount: fee },
    ]);
    await advance();
    return "charged";
  }

  // PAYMENT_METHOD: simulate charging the card, then credit church + fee.
  const reference = newReference(`auto_${rule.type.toLowerCase()}`);
  const charge = await paymentProvider.initiatePayment({
    amount: gross,
    currency: rule.currency,
    email: "auto@stater.app",
    reference,
  });
  if (charge.status !== "SUCCESS") return "failed";

  const txn = await prisma.transaction.create({
    data: {
      type: txnType,
      status: "SUCCESS",
      currency: rule.currency,
      grossAmount: gross,
      intendedAmount: intended,
      feeAmount: fee,
      initiatorId: rule.userId,
      churchId: rule.churchId,
      projectId: rule.projectId,
      payPointType: payPoint,
      givingRuleId: rule.id,
      isAutomatic: true,
      reference,
    },
  });
  await prisma.ledgerEntry.createMany({
    data: [
      { transactionId: txn.id, walletId: churchWallet.id, direction: LedgerDirection.CREDIT, amount: intended },
      { transactionId: txn.id, walletId: platformWallet.id, direction: LedgerDirection.CREDIT, amount: fee },
    ],
  });
  await advance();
  return "charged";
}

/** Process every active rule that is due. Used by the cron endpoint. */
export async function processDueRules(now: Date = new Date()) {
  const due = await prisma.givingRule.findMany({
    where: { status: "ACTIVE", nextRunAt: { lte: now } },
  });
  const results = await Promise.all(due.map((r) => chargeRule(r)));
  return { processed: due.length, results };
}
