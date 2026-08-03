import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ChurchPaymentsExplorer, type ChurchTxn } from "@/components/church/ChurchPaymentsExplorer";

export default async function ChurchPaymentsPage() {
  const user = await requireRole("CHURCH");
  const church = await prisma.church.findUnique({ where: { ownerUserId: user.id } });
  if (!church) redirect("/login");

  const [txns, projects] = await Promise.all([
    prisma.transaction.findMany({
      where: { churchId: church.id, status: "SUCCESS", type: { in: ["TITHE", "OFFERING", "PROJECT_DONATION"] } },
      include: { initiator: true, project: true },
      orderBy: { createdAt: "desc" },
      take: 300,
    }),
    prisma.project.findMany({ where: { churchId: church.id }, select: { id: true, title: true }, orderBy: { createdAt: "desc" } }),
  ]);

  const rows: ChurchTxn[] = txns.map((t) => ({
    id: t.id,
    type: t.type as ChurchTxn["type"],
    intendedKobo: Number(t.intendedAmount),
    createdAtISO: t.createdAt.toISOString(),
    donorName: t.isAnonymous ? "Anonymous giver" : t.initiator?.name ?? "—",
    projectId: t.projectId,
    projectTitle: t.project?.title ?? null,
  }));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Payments</h1>
        <p className="text-sm text-ink-faint">Tithes, offerings, and project gifts — filter by type, project, or date.</p>
      </header>

      <ChurchPaymentsExplorer txns={rows} projects={projects} />
    </div>
  );
}
