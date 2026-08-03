import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { memberSummary } from "@/lib/queries";
import { GiveForm } from "@/components/member/GiveForm";

type GiftType = "PROJECT_DONATION" | "TITHE" | "OFFERING";

export default async function GivePage({
  searchParams,
}: {
  searchParams: { type?: string; project?: string };
}) {
  const user = await requireRole("MEMBER");
  const summary = await memberSummary(user.id);

  const [churches, methods] = await Promise.all([
    prisma.church.findMany({
      orderBy: { name: "asc" },
      include: {
        projects: { where: { status: "ACTIVE" }, select: { id: true, title: true }, orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.paymentMethod.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } }),
  ]);

  const type: GiftType =
    searchParams.type === "TITHE" ? "TITHE" : searchParams.type === "OFFERING" ? "OFFERING" : "PROJECT_DONATION";

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Give</h1>
        <p className="text-sm text-ink-faint">Support a project, or give your tithe and offering.</p>
      </header>

      <GiveForm
        churches={churches.map((c) => ({ id: c.id, name: c.name, projects: c.projects }))}
        homeChurchId={user.homeChurchId}
        balanceKobo={Number(summary.balance)}
        currency={user.preferredCurrency}
        methods={methods.map((m) => ({ id: m.id, brand: m.brand, last4: m.last4 }))}
        initialType={type}
        initialProjectId={searchParams.project}
      />
    </div>
  );
}
