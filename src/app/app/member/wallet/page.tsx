import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { memberSummary } from "@/lib/queries";
import { formatNaira } from "@/lib/money";
import { Card, SectionTitle, EmptyState } from "@/components/ui";
import { TransactionRow } from "@/components/TransactionRow";
import { FundForm } from "@/components/member/FundForm";

export default async function WalletPage() {
  const user = await requireRole("MEMBER");
  const summary = await memberSummary(user.id);

  const deposits = await prisma.transaction.findMany({
    where: { initiatorId: user.id, type: "DEPOSIT", status: "SUCCESS" },
    include: { church: true, project: true },
    orderBy: { createdAt: "desc" },
    take: 6,
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Wallet</h1>
        <p className="text-sm text-ink-faint">Top up, then give whenever you&apos;re ready.</p>
      </header>

      <Card className="bg-gradient-to-br from-brand-500 to-brand-700 p-5 text-white">
        <p className="text-sm text-white/80">Available balance</p>
        <p className="mt-1 text-3xl font-extrabold tracking-tight">{formatNaira(summary.balance)}</p>
      </Card>

      <Card className="p-5">
        <SectionTitle>Add money</SectionTitle>
        <FundForm />
      </Card>

      <section>
        <SectionTitle>Top-up history</SectionTitle>
        {deposits.length === 0 ? (
          <EmptyState title="No top-ups yet" />
        ) : (
          <Card className="divide-y divide-slate-100 px-4">
            {deposits.map((t) => (
              <TransactionRow key={t.id} txn={t} perspective="member" />
            ))}
          </Card>
        )}
      </section>
    </div>
  );
}
