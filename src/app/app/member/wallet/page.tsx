import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { memberSummary } from "@/lib/queries";
import { formatMoney } from "@/lib/money";
import { Card, SectionTitle, EmptyState } from "@/components/ui";
import { TransactionRow } from "@/components/TransactionRow";
import { FundForm } from "@/components/member/FundForm";
import { IconRepeat, IconChevronRight } from "@/components/icons";

export default async function WalletPage() {
  const user = await requireRole("MEMBER");
  const cur = user.preferredCurrency;
  const summary = await memberSummary(user.id);

  const history = await prisma.transaction.findMany({
    where: { initiatorId: user.id, status: "SUCCESS" },
    include: { church: true, project: true },
    orderBy: { createdAt: "desc" },
    take: 8,
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Wallet</h1>
        <p className="text-sm text-ink-faint">Top up, then give whenever you&apos;re ready.</p>
      </header>

      <Card className="bg-gradient-to-br from-brand-500 to-brand-700 p-6 text-white">
        <p className="text-sm text-white/70">Available balance</p>
        <p className="mt-1 text-4xl font-extrabold tracking-tight">{formatMoney(summary.balance, cur)}</p>
        <p className="mt-3 text-xs text-white/60">Displayed in {cur}</p>
      </Card>

      <Card className="p-5">
        <SectionTitle>Add money</SectionTitle>
        <FundForm currency={cur} />
      </Card>

      <Link href="/app/member/auto" className="flex items-center gap-3 rounded-2xl bg-white p-4 shadow-card">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-tile-gold text-ink">
          <IconRepeat width={18} height={18} />
        </span>
        <span className="flex-1">
          <span className="block text-sm font-semibold text-ink">Automatic payments</span>
          <span className="block text-xs text-ink-faint">View, edit, or cancel recurring gifts</span>
        </span>
        <IconChevronRight width={18} height={18} className="text-ink-faint" />
      </Link>

      <section>
        <SectionTitle
          action={
            <Link href="/app/member/history" className="text-xs font-semibold text-ink-soft">
              See all
            </Link>
          }
        >
          Transaction history
        </SectionTitle>
        {history.length === 0 ? (
          <EmptyState title="No transactions yet" subtitle="Add money and send your first gift." />
        ) : (
          <Card className="divide-y divide-slate-100 px-4">
            {history.map((t) => (
              <TransactionRow key={t.id} txn={t} perspective="member" currency={cur} />
            ))}
          </Card>
        )}
      </section>
    </div>
  );
}
