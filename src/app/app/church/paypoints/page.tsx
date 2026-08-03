import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Card, SectionTitle, Pill } from "@/components/ui";
import { QrTile } from "@/components/QrTile";
import { CopyButton } from "@/components/CopyButton";

export default async function PayPointsPage() {
  const user = await requireRole("CHURCH");
  const church = await prisma.church.findUnique({ where: { ownerUserId: user.id } });
  if (!church) redirect("/login");

  const payPoints = await prisma.payPoint.findMany({
    where: { churchId: church.id },
    orderBy: { type: "asc" },
  });

  const linkFor = (slug: string) => `https://stater.app/p/${slug}`;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Pay-points</h1>
        <p className="text-sm text-ink-faint">Always-on links and QR codes for tithes and offerings.</p>
      </header>

      <div className="space-y-4">
        {payPoints.map((pp) => (
          <Card key={pp.id} className="p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-ink">{pp.type === "TITHE" ? "Tithe" : "Offering"} pay-point</h2>
                <Pill tone={pp.type === "TITHE" ? "brand" : "coin"}>Live</Pill>
              </div>
            </div>

            <div className="mt-4 flex flex-col items-center gap-3">
              <div className="rounded-2xl border border-slate-100 p-3 shadow-card">
                <QrTile value={linkFor(pp.slug)} />
              </div>
              <p className="text-xs text-ink-faint">Scan to give to {church.name}</p>
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
              <code className="truncate text-xs text-ink-soft">{linkFor(pp.slug)}</code>
              <CopyButton text={linkFor(pp.slug)} />
            </div>
          </Card>
        ))}
      </div>

      <p className="rounded-xl bg-slate-100 px-4 py-3 text-center text-xs leading-relaxed text-ink-faint">
        In production these encode live Paystack/Flutterwave pay-links. You can print QR posters for the sanctuary
        and members can pay in-app or externally.
      </p>
    </div>
  );
}
