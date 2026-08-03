import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectRaised } from "@/lib/queries";
import { formatNaira } from "@/lib/money";
import { Card, LogoTile, ProgressBar, Pill, EmptyState, LinkButton } from "@/components/ui";

export default async function ProjectsPage() {
  await requireRole("MEMBER");

  const projects = await prisma.project.findMany({
    where: { status: "ACTIVE" },
    include: { church: true },
    orderBy: { createdAt: "desc" },
  });
  const raised = await Promise.all(projects.map((p) => projectRaised(p.id)));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Projects</h1>
        <p className="text-sm text-ink-faint">Support the work your church is doing.</p>
      </header>

      {projects.length === 0 ? (
        <EmptyState title="No active projects" subtitle="Check back soon." />
      ) : (
        <div className="space-y-4">
          {projects.map((p, i) => (
            <Card key={p.id} className="p-4">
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

              {p.description ? (
                <p className="mt-3 line-clamp-2 text-sm text-ink-soft">{p.description}</p>
              ) : null}

              <div className="mt-3 flex items-baseline justify-between text-sm">
                <span className="font-bold text-ink">{formatNaira(raised[i])}</span>
                {p.goalAmount ? <span className="text-ink-faint">of {formatNaira(p.goalAmount)}</span> : null}
              </div>
              {p.goalAmount ? (
                <div className="mt-2">
                  <ProgressBar value={Number(raised[i])} max={Number(p.goalAmount)} />
                </div>
              ) : null}

              <div className="mt-4">
                <LinkButton href={`/app/member/give?project=${p.id}`} variant="ghost" className="w-full">
                  Donate to this project
                </LinkButton>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
