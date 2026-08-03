import { formatMoney } from "@/lib/money";
import { Card, LogoTile, ProgressBar, Pill, LinkButton, EmptyState } from "@/components/ui";
import { QrTile } from "@/components/QrTile";
import { CopyButton } from "@/components/CopyButton";

export type ProjectViewData = {
  title: string;
  churchName: string;
  category: string;
  colorSeed: string;
  description: string;
  raisedKobo: number;
  goalKobo: number | null;
  donorCount: number;
  deadlineISO: string | null;
  topGifts: { name: string; amountKobo: number }[];
  paylink: string;
};

const bannerBg: Record<string, string> = {
  coin: "bg-coin-500",
  ink: "bg-brand-500",
  brand: "bg-tile-sage",
  blue: "bg-tile-blue",
  rose: "bg-tile-rose",
  lilac: "bg-tile-lilac",
};

export function ProjectView({
  data,
  donateHref,
  donateLabel = "Donate to this project",
  currency = "NGN",
}: {
  data: ProjectViewData;
  donateHref: string;
  donateLabel?: string;
  currency?: string;
}) {
  return (
    <div className="space-y-5">
      <Card className="overflow-hidden">
        <div className={`h-32 w-full ${bannerBg[data.colorSeed] ?? bannerBg.brand}`} />
        <div className="p-5">
          <div className="flex items-start gap-3">
            <LogoTile name={data.title} seed={data.colorSeed} size={44} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight text-ink">{data.title}</h1>
                {data.category ? <Pill tone="muted">{data.category}</Pill> : null}
              </div>
              <p className="text-xs text-ink-faint">{data.churchName}</p>
            </div>
          </div>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-2xl font-extrabold text-ink">{formatMoney(data.raisedKobo, currency)}</span>
            {data.goalKobo ? <span className="text-sm text-ink-faint">of {formatMoney(data.goalKobo, currency)}</span> : null}
          </div>
          {data.goalKobo ? (
            <div className="mt-2">
              <ProgressBar value={data.raisedKobo} max={data.goalKobo} />
            </div>
          ) : null}

          <div className="mt-3 flex gap-4 text-xs text-ink-faint">
            <span>
              {data.donorCount} {data.donorCount === 1 ? "giver" : "givers"}
            </span>
            {data.deadlineISO ? (
              <span>Ends {new Date(data.deadlineISO).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}</span>
            ) : null}
          </div>
        </div>
      </Card>

      {data.description ? (
        <Card className="p-5">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-ink-faint">About this project</h2>
          <p className="whitespace-pre-line text-sm leading-relaxed text-ink-soft">{data.description}</p>
        </Card>
      ) : null}

      <Card className="p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-faint">Top gifts</h2>
        {data.topGifts.length === 0 ? (
          <EmptyState title="Be the first to give" />
        ) : (
          <div className="divide-y divide-slate-100">
            {data.topGifts.map((g, i) => (
              <div key={i} className="flex items-center justify-between py-2.5">
                <span className="text-sm text-ink-soft">{g.name}</span>
                <span className="text-sm font-bold text-ink">{formatMoney(g.amountKobo, currency)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="flex flex-col items-center gap-3 p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-faint">Share this project</h2>
        <div className="rounded-2xl border border-slate-100 p-3 shadow-card">
          <QrTile value={data.paylink} />
        </div>
        <div className="flex w-full items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5">
          <code className="truncate text-xs text-ink-soft">{data.paylink}</code>
          <CopyButton text={data.paylink} />
        </div>
      </Card>

      <div className="sticky bottom-2">
        <LinkButton href={donateHref} className="w-full">
          {donateLabel}
        </LinkButton>
      </div>
    </div>
  );
}
