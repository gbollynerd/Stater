import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { projectRaised } from "@/lib/queries";
import { formatMoney } from "@/lib/money";
import { CoinMark } from "@/components/icons";
import { Card, LogoTile, ProgressBar, Pill, EmptyState } from "@/components/ui";

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const church = await prisma.church.findUnique({ where: { id: params.id } });
  return { title: church ? `${church.name} · Stater` : "Church · Stater" };
}

/** Public church page — profile + all projects listed by the church. */
export default async function ChurchPublicPage({ params }: { params: { id: string } }) {
  const church = await prisma.church.findUnique({ where: { id: params.id } });
  if (!church) notFound();

  const session = await getSession();
  const projects = await prisma.project.findMany({
    where: { churchId: church.id, status: "ACTIVE" },
    orderBy: { createdAt: "desc" },
  });
  const raised = await Promise.all(projects.map((p) => projectRaised(p.id)));

  const meta = [church.denomination, church.city, church.yearFounded ? `Est. ${church.yearFounded}` : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="app-frame flex flex-col">
      <header className="flex items-center justify-between px-5 pt-5">
        <Link href="/" className="flex items-center gap-2">
          <CoinMark size={30} />
          <span className="text-base font-extrabold tracking-tight text-ink">Stater</span>
        </Link>
        <Link href={session ? "/app/member" : "/login"} className="text-sm font-semibold text-ink-soft">
          {session ? "My account" : "Sign in"}
        </Link>
      </header>

      <main className="space-y-5 px-5 pb-10 pt-5">
        {/* Church header */}
        <Card className="overflow-hidden">
          {church.coverImageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={church.coverImageUrl} alt="" className="h-36 w-full object-cover" />
          ) : (
            <div className="h-28 w-full bg-brand-500" />
          )}
          <div className="p-5">
            <div className="-mt-12 mb-2 flex items-end gap-3">
              {church.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={church.logoUrl} alt="" className="h-16 w-16 rounded-2xl border-4 border-white object-cover" />
              ) : (
                <div className="rounded-2xl border-4 border-white">
                  <LogoTile name={church.name} seed={church.colorSeed} size={60} />
                </div>
              )}
            </div>
            <h1 className="text-xl font-extrabold tracking-tight text-ink">{church.name}</h1>
            {church.tagline ? <p className="text-sm text-ink-soft">{church.tagline}</p> : null}
            {church.watchword ? (
              <p className="mt-2 inline-block rounded-full bg-tile-gold px-3 py-1 text-xs font-semibold text-ink">
                {church.watchword}
              </p>
            ) : null}
            {meta ? <p className="mt-2 text-xs text-ink-faint">{meta}</p> : null}
          </div>
        </Card>

        {/* Contact */}
        {(church.address || church.phone || church.email || church.website) && (
          <Card className="space-y-2 p-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">Contact</h2>
            {church.address ? <p className="text-sm text-ink-soft">{church.address}</p> : null}
            {church.phone ? <p className="text-sm text-ink-soft">{church.phone}</p> : null}
            {church.email ? <p className="text-sm text-ink-soft">{church.email}</p> : null}
            {church.website ? (
              <a href={church.website} className="text-sm font-semibold text-ink underline">
                {church.website}
              </a>
            ) : null}
          </Card>
        )}

        {/* Projects */}
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-faint">Projects</h2>
          {projects.length === 0 ? (
            <EmptyState title="No active projects" subtitle="Check back soon." />
          ) : (
            <div className="space-y-3">
              {projects.map((p, i) => (
                <Link key={p.id} href={`/p/${p.slug}`} className="block">
                  <Card className="p-4">
                    <div className="flex items-start gap-3">
                      <LogoTile name={p.title} seed={p.colorSeed} size={44} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="truncate text-sm font-bold text-ink">{p.title}</p>
                          {p.category ? <Pill tone="muted">{p.category}</Pill> : null}
                        </div>
                        <p className="truncate text-xs text-ink-faint">
                          {formatMoney(raised[i], "NGN")} raised{p.goalAmount ? ` of ${formatMoney(p.goalAmount, "NGN")}` : ""}
                        </p>
                      </div>
                    </div>
                    {p.goalAmount ? (
                      <div className="mt-3">
                        <ProgressBar value={Number(raised[i])} max={Number(p.goalAmount)} />
                      </div>
                    ) : null}
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
