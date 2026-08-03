import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";
import { prisma } from "@/lib/prisma";
import { churchSummary } from "@/lib/queries";
import { formatNaira } from "@/lib/money";
import { Card, SectionTitle, LogoTile, EmptyState } from "@/components/ui";
import { TransactionRow } from "@/components/TransactionRow";
import { IconLogout, IconPayout, IconPlus, IconUser } from "@/components/icons";

export default async function ChurchHome() {
  const user = await requireRole("CHURCH");
  const church = await prisma.church.findUnique({ where: { ownerUserId: user.id } });
  if (!church) redirect("/login");

  const summary = await churchSummary(church.id);

  const recent = await prisma.transaction.findMany({
    where: { churchId: church.id, status: "SUCCESS", type: { in: ["TITHE", "OFFERING", "PROJECT_DONATION"] } },
    include: { initiator: true, project: true },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  const breakdown = [
    { label: "Tithes", value: summary.tithes, tone: "bg-brand-500" },
    { label: "Offerings", value: summary.offerings, tone: "bg-coin-500" },
    { label: "Projects", value: summary.projectGifts, tone: "bg-ink" },
  ];
  const totalForBar = breakdown.reduce((s, b) => s + Number(b.value), 0) || 1;

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <LogoTile name={church.name} seed={church.colorSeed} />
          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold tracking-tight text-ink">{church.name}</h1>
            <p className="truncate text-xs text-ink-faint">{church.watchword ?? church.tagline ?? "Church account"}</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href="/app/church/profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink-soft shadow-card"
            aria-label="Church profile"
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

      {/* Balance card */}
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-br from-brand-600 to-brand-800 p-5 text-white">
          <p className="text-sm text-white/80">Available to withdraw</p>
          <p className="mt-1 text-3xl font-extrabold tracking-tight">{formatNaira(summary.available)}</p>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Link
              href="/app/church/payouts"
              className="flex items-center justify-center gap-2 rounded-xl bg-white py-2.5 text-sm font-semibold text-brand-700 hover:bg-white/90"
            >
              <IconPayout width={18} height={18} /> Withdraw
            </Link>
            <Link
              href="/app/church/projects"
              className="flex items-center justify-center gap-2 rounded-xl bg-white/15 py-2.5 text-sm font-semibold backdrop-blur hover:bg-white/25"
            >
              <IconPlus width={18} height={18} /> New project
            </Link>
          </div>
        </div>
        <div className="grid grid-cols-2 divide-x divide-slate-100">
          <div className="p-4">
            <p className="text-xs text-ink-faint">Received this month</p>
            <p className="mt-0.5 text-lg font-bold text-ink">{formatNaira(summary.receivedThisMonth)}</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-ink-faint">Givers</p>
            <p className="mt-0.5 text-lg font-bold text-ink">{summary.giverCount}</p>
          </div>
        </div>
      </Card>

      {/* Breakdown */}
      <Card className="p-5">
        <SectionTitle>Where funds come from</SectionTitle>
        <div className="flex h-3 overflow-hidden rounded-full bg-slate-100">
          {breakdown.map((b) => (
            <div key={b.label} className={b.tone} style={{ width: `${(Number(b.value) / totalForBar) * 100}%` }} />
          ))}
        </div>
        <div className="mt-4 space-y-2">
          {breakdown.map((b) => (
            <div key={b.label} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2 text-ink-soft">
                <span className={`h-2.5 w-2.5 rounded-full ${b.tone}`} />
                {b.label}
              </span>
              <span className="font-semibold text-ink">{formatNaira(b.value)}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Recent incoming */}
      <section>
        <SectionTitle>Recent gifts</SectionTitle>
        {recent.length === 0 ? (
          <EmptyState title="No gifts yet" subtitle="Share your pay-points so members can give." />
        ) : (
          <Card className="divide-y divide-slate-100 px-4">
            {recent.map((t) => (
              <TransactionRow key={t.id} txn={t} perspective="church" />
            ))}
          </Card>
        )}
      </section>
    </div>
  );
}
