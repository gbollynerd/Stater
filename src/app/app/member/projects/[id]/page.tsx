import Link from "next/link";
import { notFound } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectRaised } from "@/lib/queries";
import { ProjectView, type ProjectViewData } from "@/components/ProjectView";
import { IconArrowLeft } from "@/components/icons";

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const user = await requireRole("MEMBER");

  const project = await prisma.project.findUnique({
    where: { id: params.id },
    include: { church: true },
  });
  if (!project) notFound();

  const raised = await projectRaised(project.id);
  const gifts = await prisma.transaction.findMany({
    where: { projectId: project.id, status: "SUCCESS", type: "PROJECT_DONATION" },
    include: { initiator: true },
    orderBy: { intendedAmount: "desc" },
    take: 5,
  });

  const data: ProjectViewData = {
    title: project.title,
    churchName: project.church.name,
    category: project.category ?? "",
    colorSeed: project.colorSeed,
    description: project.description ?? "",
    raisedKobo: Number(raised),
    goalKobo: project.goalAmount ? Number(project.goalAmount) : null,
    donorCount: new Set(gifts.map((g) => g.initiatorId)).size,
    deadlineISO: project.deadline ? project.deadline.toISOString() : null,
    topGifts: gifts.map((g) => ({ name: g.isAnonymous ? "Anonymous" : g.initiator?.name ?? "—", amountKobo: Number(g.intendedAmount) })),
    paylink: `https://stater.app/p/${project.slug}`,
  };

  return (
    <div className="space-y-5">
      <Link href="/app/member/projects" className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft">
        <IconArrowLeft width={16} height={16} /> Discover
      </Link>
      <ProjectView data={data} donateHref={`/app/member/give?project=${project.id}`} currency={user.preferredCurrency} />
    </div>
  );
}
