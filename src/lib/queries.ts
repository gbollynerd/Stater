import "server-only";
import { prisma } from "./prisma";
import { getUserWallet, getChurchWallet, walletBalance } from "./ledger";

const GIVING_TYPES = ["TITHE", "OFFERING", "PROJECT_DONATION"] as const;

function startOfMonth(): Date {
  const d = new Date();
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

export async function memberSummary(userId: string) {
  const wallet = await getUserWallet(userId);
  const [balance, allTime, thisMonth] = await Promise.all([
    walletBalance(wallet.id),
    prisma.transaction.aggregate({
      where: { initiatorId: userId, status: "SUCCESS", type: { in: [...GIVING_TYPES] } },
      _sum: { intendedAmount: true },
    }),
    prisma.transaction.aggregate({
      where: {
        initiatorId: userId,
        status: "SUCCESS",
        type: { in: [...GIVING_TYPES] },
        createdAt: { gte: startOfMonth() },
      },
      _sum: { intendedAmount: true },
    }),
  ]);
  return {
    balance,
    totalGiven: allTime._sum.intendedAmount ?? 0n,
    givenThisMonth: thisMonth._sum.intendedAmount ?? 0n,
  };
}

export async function projectRaised(projectId: string): Promise<bigint> {
  const r = await prisma.transaction.aggregate({
    where: { projectId, status: "SUCCESS", type: "PROJECT_DONATION" },
    _sum: { intendedAmount: true },
  });
  return r._sum.intendedAmount ?? 0n;
}

export async function churchSummary(churchId: string) {
  const wallet = await getChurchWallet(churchId);
  const [available, allTime, thisMonth, tithes, offerings, projectGifts, giverCount] = await Promise.all([
    walletBalance(wallet.id),
    prisma.transaction.aggregate({
      where: { churchId, status: "SUCCESS", type: { in: ["TITHE", "OFFERING", "PROJECT_DONATION"] } },
      _sum: { intendedAmount: true },
    }),
    prisma.transaction.aggregate({
      where: {
        churchId,
        status: "SUCCESS",
        type: { in: ["TITHE", "OFFERING", "PROJECT_DONATION"] },
        createdAt: { gte: startOfMonth() },
      },
      _sum: { intendedAmount: true },
    }),
    prisma.transaction.aggregate({ where: { churchId, status: "SUCCESS", type: "TITHE" }, _sum: { intendedAmount: true } }),
    prisma.transaction.aggregate({ where: { churchId, status: "SUCCESS", type: "OFFERING" }, _sum: { intendedAmount: true } }),
    prisma.transaction.aggregate({ where: { churchId, status: "SUCCESS", type: "PROJECT_DONATION" }, _sum: { intendedAmount: true } }),
    prisma.transaction.findMany({
      where: { churchId, status: "SUCCESS", initiatorId: { not: null } },
      distinct: ["initiatorId"],
      select: { initiatorId: true },
    }),
  ]);

  return {
    available,
    totalReceived: allTime._sum.intendedAmount ?? 0n,
    receivedThisMonth: thisMonth._sum.intendedAmount ?? 0n,
    tithes: tithes._sum.intendedAmount ?? 0n,
    offerings: offerings._sum.intendedAmount ?? 0n,
    projectGifts: projectGifts._sum.intendedAmount ?? 0n,
    giverCount: giverCount.length,
  };
}
