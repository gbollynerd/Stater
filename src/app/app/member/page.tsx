import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { prisma } from "@/lib/prisma";
import { memberSummary, projectRaised } from "@/lib/queries";
import { formatMoney } from "@/lib/money";
import { Card, SectionTitle, LinkButton, LogoTile, ProgressBar, EmptyState, Pill } from "@/components/ui";
import { TransactionRow } from "@/components/TransactionRow";
import { IconPlus, IconGive, IconLogout, IconUser } from "@/components/icons";

export default async function MemberHome() {
  const user = await requireRole("MEMBER");
  if (!user.onboardingComplete) redirect("/onboarding");
  const cur = user.preferredCurrency;
  const summary = await memberSummary(user.id);

  const church = user.homeChurchId
    ? await prisma.church.findUnique({ where: { id: user.homeChurchId } })
    : null;

  const projects = church
    ? await prisma.project.findMany({
        where: { churchId: church.id, status: "ACTIVE" },
        orderBy: { createdAt: "desc" },
        take: 2,
      })
    : [];
  const raised = await Promise.all(projects.map((p) => projectRaised(p.id)));

  const recent = await prisma.transaction.findMany({
    where: { initiatorId: user.id, status: "SUCCESS" },
    include: { church: true, project: true },
    orderBy: { createdAt: "desc" },
    take: 4,
  });

  const firstName = user.name.split(" ")[0];

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm text-ink-faint">Good to see you,</p>
          <h1 className="text-xl font-extrabold tracking-tight text-ink">{firstName}</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/app/member/profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink-soft shadow-card"
            aria-label="Profile"
          >
            <IconUser width={18} height={18} />
          </Link>
          <form action={logoutAction}>
            <button className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink-soft shadow-card" aria-label="Log out">
              <IconLogout width={18} height={18} />
            </button>
          </form>
        </div>
      </header>

      {/* Wallet card */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-br from-brand-500 to-brand-700 p-5 text-white">
          <p className="text-sm text-white/80">Wallet balance</p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight">{formatMoney(summary.balance, cur)}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link
              href="/app/member/wallet"
              className="flex items-center justify-center gap-2 rounded-xl bg-white/15 py-2.5 text-sm font-semibold backdrop-blur hover:bg-white/25"
            >
              <IconPlus width={18} height={18} /> Add money
            </Link>
            <Link
              href="/app/member/give"
              className="flex items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-semibold text-brand-700 hover:bg-white/90"
            >
              <IconGive width={18} height={18} /> Give
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 divide-x divide-slate-100">
          <div className="p-4">
            <p className="text-xs text-ink-faint">Given this month</p>
            <p className="mt-0.5 text-lg font-bold text-ink">{formatMoney(summary.givenThisMonth, cur)}</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-ink-faint">Given all-time</p>
            <p className="mt-0.5 text-lg font-bold text-ink">{formatMoney(summary.totalGiven, cur)}</p>
          </div>
        </div>
      </Card>

      {/* Church context */}
      {church ? (
        <Link href={`/c/${church.id}`} className="block">
          <Card className="flex items-center gap-3 p-4">
            <LogoTile name={church.name} seed={church.colorSeed} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-ink">{church.name}</p>
              <p className="truncate text-xs text-ink-faint">{church.watchword ?? church.tagline ?? "Your church"}</p>
            </div>
            <Pill tone="brand">View</Pill>
          </Card>
        </Link>
      ) : (
        <Card className="p-4">
          <p className="text-sm font-semibold text-ink">You haven&apos;t picked a church yet</p>
          <p className="mt-1 text-xs text-ink-faint">
            You can still give to any church with a pay-link. Set a home church from your profile later.
          </p>
        </Card>
      )}

      {/* Featured projects */}
      {projects.length > 0 && (
        <section>
          <SectionTitle action={<Link href="/app/member/projects" className="text-xs font-semibold text-brand-600">See all</Link>}>
            Church projects
          </SectionTitle>
          <div className="space-y-3">
            {projects.map((p, i) => (
              <Card key={p.id} className="p-4">
                <div className="flex items-start gap-3">
                  <LogoTile name={p.title} seed={p.colorSeed} size={40} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-bold text-ink">{p.title}</p>
                    <p className="mt-0.5 text-xs text-ink-faint">
                      {formatMoney(raised[i], cur)} raised{p.goalAmount ? ` of ${formatMoney(p.goalAmount, cur)}` : ""}
                    </p>
                  </div>
                </div>
                {p.goalAmount ? (
                  <div className="mt-3">
                    <ProgressBar value={Number(raised[i])} max={Number(p.goalAmount)} />
                  </div>
                ) : null}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Recent activity */}
      <section>
        <SectionTitle action={<Link href="/app/member/history" className="text-xs font-semibold text-brand-600">See all</Link>}>
          Recent activity
        </SectionTitle>
        {recent.length === 0 ? (
          <EmptyState title="No activity yet" subtitle="Add money and send your first gift." />
        ) : (
          <Card className="divide-y divide-slate-100 px-4">
            {recent.map((t) => (
              <TransactionRow key={t.id} txn={t} perspective="member" currency={cur} />
            ))}
          </Card>
        )}
      </section>
    </div>
  );
}
