import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectRaised } from "@/lib/queries";
import { toggleProjectStatusAction } from "@/app/actions/church";
import { formatNaira } from "@/lib/money";
import { Card, SectionTitle, LogoTile, ProgressBar, Pill, EmptyState } from "@/components/ui";
import { CreateProjectForm } from "@/components/church/CreateProjectForm";
import { CopyButton } from "@/components/CopyButton";

export default async function ChurchProjectsPage() {
  const user = await requireRole("CHURCH");
  const church = await prisma.church.findUnique({ where: { ownerUserId: user.id } });
  if (!church) redirect("/login");

  const projects = await prisma.project.findMany({
    where: { churchId: church.id },
    orderBy: { createdAt: "desc" },
  });
  const raised = await Promise.all(projects.map((p) => projectRaised(p.id)));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Projects</h1>
        <p className="text-sm text-ink-faint">Create campaigns and track what you raise.</p>
      </header>

      <CreateProjectForm />

      <section>
        <SectionTitle>Your projects</SectionTitle>
        {projects.length === 0 ? (
          <EmptyState title="No projects yet" subtitle="Create your first campaign above." />
        ) : (
          <div className="space-y-3">
            {projects.map((p, i) => (
              <Card key={p.id} className="p-4">
                <div className="flex items-start gap-3">
                  <LogoTile name={p.title} seed={p.colorSeed} size={40} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="truncate text-sm font-bold text-ink">{p.title}</p>
                      <Pill tone={p.status === "ACTIVE" ? "success" : "muted"}>{p.status.toLowerCase()}</Pill>
                    </div>
                    <p className="mt-0.5 text-xs text-ink-faint">
                      {formatNaira(raised[i])} raised{p.goalAmount ? ` of ${formatNaira(p.goalAmount)}` : ""}
                    </p>
                  </div>
                  <form action={toggleProjectStatusAction}>
                    <input type="hidden" name="projectId" value={p.id} />
                    <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-ink-soft hover:border-slate-300">
                      {p.status === "ACTIVE" ? "Pause" : "Resume"}
                    </button>
                  </form>
                </div>
                {p.goalAmount ? (
                  <div className="mt-3">
                    <ProgressBar value={Number(raised[i])} max={Number(p.goalAmount)} />
                  </div>
                ) : null}
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2">
                  <code className="truncate text-xs text-ink-soft">stater.app/p/{p.slug}</code>
                  <CopyButton text={`https://stater.app/p/${p.slug}`} label="Copy paylink" />
                </div>
                <Link
                  href={`/app/church/projects/${p.id}`}
                  className="mt-2 block rounded-lg border border-slate-200 py-2 text-center text-xs font-semibold text-ink-soft hover:border-slate-300"
                >
                  Edit details &amp; view history
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
