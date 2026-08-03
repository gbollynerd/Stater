import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { projectRaised } from "@/lib/queries";
import { CoinMark } from "@/components/icons";
import { ProjectView, type ProjectViewData } from "@/components/ProjectView";

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const project = await prisma.project.findUnique({ where: { slug: params.slug }, include: { church: true } });
  if (!project) return { title: "Project — Stater" };
  return {
    title: `${project.title} — ${project.church.name} · Stater`,
    description: project.description ?? undefined,
  };
}

/** Public campaign page — viewable without an account. */
export default async function PublicProjectPage({ params }: { params: { slug: string } }) {
  const project = await prisma.project.findUnique({
    where: { slug: params.slug },
    include: { church: true },
  });
  if (!project) notFound();

  const session = await getSession();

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

  // Logged-in members go straight to giving; visitors are prompted to sign in.
  const giveTarget = `/app/member/give?project=${project.id}`;
  const donateHref = session ? giveTarget : `/login?next=${encodeURIComponent(giveTarget)}`;

  return (
    <div className="app-frame flex flex-col">
      <header className="flex items-center justify-between px-5 pt-5">
        <Link href="/" className="flex items-center gap-2">
          <CoinMark size={30} />
          <span className="text-base font-extrabold tracking-tight text-ink">Stater</span>
        </Link>
        {session ? (
          <Link href="/app/member" className="text-sm font-semibold text-ink-soft">
            My account
          </Link>
        ) : (
          <Link href="/login" className="rounded-lg bg-brand-500 px-3 py-1.5 text-sm font-semibold text-white">
            Sign in
          </Link>
        )}
      </header>

      <main className="px-5 pb-10 pt-5">
        <ProjectView data={data} donateHref={donateHref} donateLabel={session ? "Donate to this project" : "Sign in to donate"} currency="NGN" />
        <p className="mt-4 text-center text-xs text-ink-faint">Powered by Stater — giving made effortless.</p>
      </main>
    </div>
  );
}
