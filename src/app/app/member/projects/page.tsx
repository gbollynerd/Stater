import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectRaised } from "@/lib/queries";
import { formatMoney } from "@/lib/money";
import { Card, LogoTile, ProgressBar, Pill, EmptyState } from "@/components/ui";

export default async function DiscoverPage() {
  const user = await requireRole("MEMBER");
  const cur = user.preferredCurrency;
  const profile = await prisma.memberProfile.findUnique({ where: { userId: user.id } });
  const causes = profile?.causes ?? [];

  const projects = await prisma.project.findMany({
    where: {
      status: "ACTIVE",
      ...(causes.length ? { category: { in: causes } } : {}),
    },
    include: { church: true },
    orderBy: { createdAt: "desc" },
  });
  const raised = await Promise.all(projects.map((p) => projectRaised(p.id)));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">Discover</h1>
        <p className="text-sm text-ink-faint">
          {causes.length ? `Projects in the causes you care about: ${causes.join(", ")}.` : "Projects you can support."}
        </p>
      </header>

      {causes.length === 0 && (
        <Card className="p-4">
          <p className="text-sm font-semibold text-ink">Tell us what you care about</p>
          <p className="mt-1 text-xs text-ink-faint">
            Pick your causes in{" "}
            <Link href="/app/member/profile" className="font-semibold text-ink">
              your profile
            </Link>{" "}
            and we&apos;ll tailor these suggestions to you.
          </p>
        </Card>
      )}

      {projects.length === 0 ? (
        <EmptyState
          title="No matching projects yet"
          subtitle={causes.length ? "Nothing in your causes right now — check back soon." : "Check back soon."}
        />
      ) : (
        <div className="space-y-3">
          {projects.map((p, i) => (
            <Link key={p.id} href={`/app/member/projects/${p.id}`} className="block">
              <Card className="p-4">
                <div className="flex items-start gap-3">
                  <LogoTile name={p.title} seed={p.colorSeed} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-ink">{p.title}</p>
                      {p.category ? <Pill tone="muted">{p.category}</Pill> : null}
                    </div>
                    <p className="truncate text-xs text-ink-faint">{p.church.name}</p>
                  </div>
                </div>
                {p.description ? <p className="mt-3 line-clamp-2 text-sm text-ink-soft">{p.description}</p> : null}
                <div className="mt-3 flex items-baseline justify-between text-sm">
                  <span className="font-bold text-ink">{formatMoney(raised[i], cur)}</span>
                  {p.goalAmount ? <span className="text-ink-faint">of {formatMoney(p.goalAmount, cur)}</span> : null}
                </div>
                {p.goalAmount ? (
                  <div className="mt-2">
                    <ProgressBar value={Number(raised[i])} max={Number(p.goalAmount)} />
                  </div>
                ) : null}
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
