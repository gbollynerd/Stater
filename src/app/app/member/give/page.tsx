import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { memberSummary } from "@/lib/queries";
import { GiveForm } from "@/components/member/GiveForm";

type GiftType = "TITHE" | "OFFERING" | "PROJECT_DONATION";

export default async function GivePage({
  searchParams,
}: {
  searchParams: { type?: string; project?: string };
}) {
  const user = await requireRole("MEMBER");
  const summary = await memberSummary(user.id);

  const churches = await prisma.church.findMany({
    orderBy: { name: "asc" },
    include: {
      projects: { where: { status: "ACTIVE" }, select: { id: true, title: true }, orderBy: { createdAt: "desc" } },
    },
  });

  const type: GiftType =
    searchParams.type === "OFFERING"
      ? "OFFERING"
      : searchParams.project || searchParams.type === "PROJECT_DONATION"
      ? "PROJECT_DONATION"
      : "TITHE";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Give</h1>
        <p className="text-sm text-ink-faint">Tithes, offerings, and project gifts — from your wallet.</p>
      </header>

      <GiveForm
        churches={churches.map((c) => ({ id: c.id, name: c.name, projects: c.projects }))}
        homeChurchId={user.homeChurchId}
        balanceKobo={Number(summary.balance)}
        initialType={type}
        initialProjectId={searchParams.project}
      />
    </div>
  );
}
