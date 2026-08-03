import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteRuleAction, toggleRuleAction, runRuleNowAction } from "@/app/actions/auto";
import { formatMoney } from "@/lib/money";
import { Card, SectionTitle, EmptyState, Pill, LinkButton } from "@/components/ui";
import { EditRuleForm } from "@/components/member/EditRuleForm";
import { IconArrowLeft, IconTrash, IconRepeat } from "@/components/icons";

function dateLabel(d: Date) {
  return new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
}

const typeLabel = (t: string) => (t === "TITHE" ? "tithe" : t === "OFFERING" ? "offering" : "project gift");

export default async function AutoGivingPage() {
  const user = await requireRole("MEMBER");
  if (!user.onboardingComplete) redirect("/onboarding");
  const cur = user.preferredCurrency;

  const rules = await prisma.givingRule.findMany({
    where: { userId: user.id },
    include: { church: true, paymentMethod: true, project: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <Link href="/app/member/wallet" className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft">
        <IconArrowLeft width={16} height={16} /> Wallet
      </Link>

      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Automatic payments</h1>
        <p className="text-sm text-ink-faint">Recurring gifts you&apos;ve set up. Edit, pause, or delete anytime.</p>
      </header>

      {rules.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            title="No automatic payments yet"
            subtitle="Turn on “Make this payment automatic” when you give to set one up."
          />
          <LinkButton href="/app/member/give" className="w-full">
            Give
          </LinkButton>
        </div>
      ) : (
        <section className="space-y-3">
          {rules.map((r) => (
            <Card key={r.id} className="p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-tile-gold text-ink">
                  <IconRepeat width={18} height={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-ink">
                      {formatMoney(r.amount, cur)} {typeLabel(r.type)}
                    </p>
                    <Pill tone={r.status === "ACTIVE" ? "success" : "muted"}>{r.status.toLowerCase()}</Pill>
                  </div>
                  <p className="mt-0.5 text-xs text-ink-faint">
                    {r.interval === "MONTHLY" ? "Monthly" : "Weekly"} · {r.project ? r.project.title : r.church.name}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-faint">
                    From {r.fundingSource === "WALLET" ? "wallet" : `card ••••${r.paymentMethod?.last4 ?? ""}`} · next {dateLabel(r.nextRunAt)}
                  </p>
                </div>
                <form action={deleteRuleAction}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="text-ink-faint hover:text-red-500" aria-label="Delete schedule">
                    <IconTrash width={18} height={18} />
                  </button>
                </form>
              </div>

              <div className="mt-3 flex gap-2">
                <form action={toggleRuleAction} className="flex-1">
                  <input type="hidden" name="id" value={r.id} />
                  <button className="w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-ink-soft hover:border-slate-300">
                    {r.status === "ACTIVE" ? "Pause" : "Resume"}
                  </button>
                </form>
                <form action={runRuleNowAction} className="flex-1">
                  <input type="hidden" name="id" value={r.id} />
                  <button className="w-full rounded-lg bg-brand-50 py-2 text-xs font-semibold text-ink hover:bg-brand-100">
                    Charge now (demo)
                  </button>
                </form>
              </div>

              <div className="mt-2">
                <EditRuleForm
                  rule={{
                    id: r.id,
                    amountKobo: Number(r.amount),
                    interval: r.interval as "MONTHLY" | "WEEKLY",
                    dayOfInterval: r.dayOfInterval,
                    notifyOnCharge: r.notifyOnCharge,
                  }}
                  currency={cur}
                />
              </div>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
}
