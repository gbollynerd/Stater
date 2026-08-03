import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { churchSummary } from "@/lib/queries";
import { formatNaira } from "@/lib/money";
import { Card, SectionTitle, EmptyState, Pill } from "@/components/ui";
import { PayoutForm } from "@/components/church/PayoutForm";

function dateLabel(d: Date) {
  return new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

export default async function PayoutsPage() {
  const user = await requireRole("CHURCH");
  const church = await prisma.church.findUnique({ where: { ownerUserId: user.id } });
  if (!church) redirect("/login");

  const summary = await churchSummary(church.id);
  const payouts = await prisma.payout.findMany({
    where: { churchId: church.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Payouts</h1>
        <p className="text-sm text-ink-faint">Withdraw received funds to your settlement account.</p>
      </header>

      <Card className="bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white">
        <p className="text-sm text-white/80">Available to withdraw</p>
        <p className="mt-1 text-3xl font-extrabold tracking-tight">{formatNaira(summary.available)}</p>
      </Card>

      <Card className="p-5">
        <SectionTitle>Request a payout</SectionTitle>
        <PayoutForm availableKobo={Number(summary.available)} />
      </Card>

      <section>
        <SectionTitle>Payout history</SectionTitle>
        {payouts.length === 0 ? (
          <EmptyState title="No payouts yet" />
        ) : (
          <Card className="divide-y divide-slate-100 px-4">
            {payouts.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{formatNaira(p.amount)}</p>
                  <p className="text-xs text-ink-faint">
                    {p.bankName ?? "Bank"} · {dateLabel(p.createdAt)}
                  </p>
                </div>
                <Pill tone={p.status === "PAID" ? "success" : "muted"}>{p.status.toLowerCase()}</Pill>
              </div>
            ))}
          </Card>
        )}
      </section>
    </div>
  );
}
