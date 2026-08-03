import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectRaised } from "@/lib/queries";
import { formatMoney } from "@/lib/money";
import { Card, SectionTitle, ProgressBar, EmptyState } from "@/components/ui";
import { CopyButton } from "@/components/CopyButton";
import { ProjectEditForm, type ProjectEditInitial } from "@/components/church/ProjectEditForm";
import { IconArrowLeft } from "@/components/icons";

export default async function ChurchProjectDetailPage({ params }: { params: { id: string } }) {
  const user = await requireRole("CHURCH");
  const church = await prisma.church.findUnique({ where: { ownerUserId: user.id } });
  if (!church) redirect("/login");

  const project = await prisma.project.findUnique({ where: { id: params.id } });
  if (!project || project.churchId !== church.id) notFound();

  const raised = await projectRaised(project.id);
  const gifts = await prisma.transaction.findMany({
    where: { projectId: project.id, status: "SUCCESS", type: "PROJECT_DONATION" },
    include: { initiator: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const initial: ProjectEditInitial = {
    id: project.id,
    title: project.title,
    description: project.description ?? "",
    category: project.category ?? "",
    goal: project.goalAmount ? String(Number(project.goalAmount) / 100) : "",
    deadline: project.deadline ? project.deadline.toISOString().slice(0, 10) : "",
    colorSeed: project.colorSeed,
    status: project.status,
  };

  return (
    <div className="space-y-6">
      <Link href="/app/church/projects" className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft">
        <IconArrowLeft width={16} height={16} /> Projects
      </Link>

      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">{project.title}</h1>
        <p className="text-sm text-ink-faint">
          {formatMoney(raised, "NGN")} raised{project.goalAmount ? ` of ${formatMoney(project.goalAmount, "NGN")}` : ""}
        </p>
      </header>

      {project.goalAmount ? <ProgressBar value={Number(raised)} max={Number(project.goalAmount)} /> : null}

      <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
        <code className="truncate text-xs text-ink-soft">stater.app/p/{project.slug}</code>
        <CopyButton text={`https://stater.app/p/${project.slug}`} label="Copy paylink" />
      </div>

      <Card className="p-5">
        <SectionTitle>Edit details</SectionTitle>
        <ProjectEditForm initial={initial} />
      </Card>

      <section>
        <SectionTitle>Payment history ({gifts.length})</SectionTitle>
        {gifts.length === 0 ? (
          <EmptyState title="No gifts to this project yet" />
        ) : (
          <Card className="divide-y divide-slate-100 px-4">
            {gifts.map((g) => (
              <div key={g.id} className="flex items-center justify-between py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">
                    {g.isAnonymous ? "Anonymous giver" : g.initiator?.name ?? "—"}
                  </p>
                  <p className="text-xs text-ink-faint">
                    {new Date(g.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
                <p className="text-sm font-bold text-ink">{formatMoney(g.intendedAmount, "NGN")}</p>
              </div>
            ))}
          </Card>
        )}
      </section>
    </div>
  );
}
