import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { memberSummary } from "@/lib/queries";
import { formatMoney } from "@/lib/money";
import { Card, SectionTitle, EmptyState } from "@/components/ui";
import { TransactionRow } from "@/components/TransactionRow";

export default async function HistoryPage() {
  const user = await requireRole("MEMBER");
  const cur = user.preferredCurrency;
  const summary = await memberSummary(user.id);

  const txns = await prisma.transaction.findMany({
    where: { initiatorId: user.id, status: "SUCCESS" },
    include: { church: true, project: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">History</h1>
        <p className="text-sm text-ink-faint">Every gift and top-up, in one place.</p>
      </header>

      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <p className="text-xs text-ink-faint">Given this month</p>
          <p className="mt-0.5 text-lg font-bold text-ink">{formatMoney(summary.givenThisMonth, cur)}</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-ink-faint">Given all-time</p>
          <p className="mt-0.5 text-lg font-bold text-ink">{formatMoney(summary.totalGiven, cur)}</p>
        </Card>
      </div>

      <section>
        <SectionTitle>All activity</SectionTitle>
        {txns.length === 0 ? (
          <EmptyState title="Nothing here yet" subtitle="Your gifts and top-ups will appear here." />
        ) : (
          <Card className="divide-y divide-slate-100 px-4">
            {txns.map((t) => (
              <TransactionRow key={t.id} txn={t} perspective="member" currency={cur} />
            ))}
          </Card>
        )}
      </section>
    </div>
  );
}
