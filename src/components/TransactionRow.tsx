import { formatMoney } from "@/lib/money";
import { IconArrowUp, IconArrowDown, IconGive } from "@/components/icons";

type TxnLike = {
  type: string;
  intendedAmount: bigint;
  grossAmount: bigint;
  createdAt: Date;
  project?: { title: string } | null;
  church?: { name: string } | null;
  isAnonymous?: boolean;
  initiator?: { name: string } | null;
};

const meta: Record<string, { label: string; tint: string; icon: "in" | "out" | "give" }> = {
  DEPOSIT: { label: "Wallet top-up", tint: "text-ink bg-tile-sage", icon: "in" },
  TITHE: { label: "Tithe", tint: "text-ink bg-tile-gold", icon: "give" },
  OFFERING: { label: "Offering", tint: "text-ink bg-tile-gold", icon: "give" },
  PROJECT_DONATION: { label: "Project gift", tint: "text-ink bg-tile-blue", icon: "give" },
  PAYOUT: { label: "Payout", tint: "text-ink bg-tile-rose", icon: "out" },
};

function dateLabel(d: Date) {
  return new Date(d).toLocaleDateString("en-NG", { day: "numeric", month: "short" });
}

/** perspective: "member" shows debits as negative; "church" shows credits as positive. */
export function TransactionRow({
  txn,
  perspective,
  currency = "NGN",
}: {
  txn: TxnLike;
  perspective: "member" | "church";
  currency?: string;
}) {
  const m = meta[txn.type] ?? { label: txn.type, tint: "text-ink bg-slate-100", icon: "give" as const };

  let title = m.label;
  if (txn.type === "PROJECT_DONATION" && txn.project) title = txn.project.title;

  let amount: string;
  if (perspective === "member") {
    const isCredit = txn.type === "DEPOSIT";
    amount = `${isCredit ? "+" : "−"}${formatMoney(txn.grossAmount, currency)}`;
  } else {
    const isDebit = txn.type === "PAYOUT";
    amount = `${isDebit ? "−" : "+"}${formatMoney(isDebit ? txn.grossAmount : txn.intendedAmount, currency)}`;
  }

  const subtitle =
    perspective === "church"
      ? txn.isAnonymous
        ? "Anonymous giver"
        : txn.initiator?.name ?? "—"
      : txn.church?.name ?? (txn.type === "DEPOSIT" ? "From your card" : "");

  const Icon = m.icon === "in" ? IconArrowDown : m.icon === "out" ? IconArrowUp : IconGive;

  return (
    <div className="flex items-center gap-3 py-3">
      <div className={`flex h-10 w-10 items-center justify-center rounded-full ${m.tint}`}>
        <Icon width={18} height={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{title}</p>
        <p className="truncate text-xs text-ink-faint">
          {subtitle}
          {subtitle ? " · " : ""}
          {dateLabel(txn.createdAt)}
        </p>
      </div>
      <div className="text-sm font-bold text-ink">{amount}</div>
    </div>
  );
}
