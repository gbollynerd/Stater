import "server-only";
import { prisma } from "./prisma";
import { WalletOwnerType, LedgerDirection } from "@prisma/client";

/** Derived wallet balance = SUM(credits) - SUM(debits). Balances are never stored. */
export async function walletBalance(walletId: string): Promise<bigint> {
  const [credits, debits] = await Promise.all([
    prisma.ledgerEntry.aggregate({
      where: { walletId, direction: LedgerDirection.CREDIT },
      _sum: { amount: true },
    }),
    prisma.ledgerEntry.aggregate({
      where: { walletId, direction: LedgerDirection.DEBIT },
      _sum: { amount: true },
    }),
  ]);
  return (credits._sum.amount ?? 0n) - (debits._sum.amount ?? 0n);
}

/**
 * Get (or lazily create) a user's wallet for a currency.
 * Uses find-then-create because the compound unique includes nullable columns
 * (churchId), which Prisma can't look up via upsert/findUnique.
 */
export async function getUserWallet(userId: string, currency = "NGN") {
  const existing = await prisma.wallet.findFirst({
    where: { ownerType: WalletOwnerType.USER, userId, currency },
  });
  if (existing) return existing;
  return prisma.wallet.create({ data: { ownerType: WalletOwnerType.USER, userId, currency } });
}

export async function getChurchWallet(churchId: string, currency = "NGN") {
  const existing = await prisma.wallet.findFirst({
    where: { ownerType: WalletOwnerType.CHURCH, churchId, currency },
  });
  if (existing) return existing;
  return prisma.wallet.create({ data: { ownerType: WalletOwnerType.CHURCH, churchId, currency } });
}

export async function getPlatformWallet(currency = "NGN") {
  const existing = await prisma.wallet.findFirst({
    where: { ownerType: WalletOwnerType.PLATFORM, currency },
  });
  if (existing) return existing;
  return prisma.wallet.create({ data: { ownerType: WalletOwnerType.PLATFORM, currency } });
}

type Posting = { walletId: string; direction: LedgerDirection; amount: bigint };

/**
 * Post a balanced set of ledger entries. Enforces that total debits === total
 * credits (double-entry invariant).
 */
export async function postEntries(transactionId: string, postings: Posting[]) {
  const debits = postings
    .filter((p) => p.direction === LedgerDirection.DEBIT)
    .reduce((s, p) => s + p.amount, 0n);
  const credits = postings
    .filter((p) => p.direction === LedgerDirection.CREDIT)
    .reduce((s, p) => s + p.amount, 0n);

  if (debits !== credits) {
    throw new Error(`Unbalanced ledger posting: debits=${debits} credits=${credits}`);
  }

  await prisma.ledgerEntry.createMany({
    data: postings.map((p) => ({
      transactionId,
      walletId: p.walletId,
      direction: p.direction,
      amount: p.amount,
    })),
  });
}
