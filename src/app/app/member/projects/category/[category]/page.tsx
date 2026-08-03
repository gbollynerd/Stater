import Link from "next/link";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { projectRaised } from "@/lib/queries";
import { ProjectsExplorer, type ProjectCard } from "@/components/member/ProjectsExplorer";
import { IconArrowLeft } from "@/components/icons";

export default async function CategoryPage({ params }: { params: { category: string } }) {
  const user = await requireRole("MEMBER");
  const category = decodeURIComponent(params.category);

  const projects = await prisma.project.findMany({
    where: { status: "ACTIVE", category },
    include: { church: true },
    orderBy: { createdAt: "desc" },
  });
  const raised = await Promise.all(projects.map((p) => projectRaised(p.id)));

  const cards: ProjectCard[] = projects.map((p, i) => ({
    id: p.id,
    title: p.title,
    description: p.description ?? "",
    category: p.category ?? "",
    churchId: p.churchId,
    churchName: p.church.name,
    colorSeed: p.colorSeed,
    raisedKobo: Number(raised[i]),
    goalKobo: p.goalAmount ? Number(p.goalAmount) : null,
    createdAt: p.createdAt.toISOString(),
  }));

  return (
    <div className="space-y-5">
      <Link href="/app/member/projects" className="inline-flex items-center gap-1 text-sm font-medium text-ink-soft">
        <IconArrowLeft width={16} height={16} /> Discover
      </Link>
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink">{category}</h1>
        <p className="text-sm text-ink-faint">
          {cards.length} {cards.length === 1 ? "project" : "projects"} in this category
        </p>
      </header>

      <ProjectsExplorer projects={cards} homeChurchId={user.homeChurchId} categories={[]} currency={user.preferredCurrency} />
    </div>
  );
}
