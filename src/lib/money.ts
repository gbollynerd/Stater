// All monetary amounts are BigInt in the smallest unit (kobo).

export function toKobo(naira: number): bigint {
  return BigInt(Math.round(naira * 100));
}

export function feeFor(intended: bigint): bigint {
  // Platform fee: 1.5% (giver covers). Configurable in production via FeeConfig.
  return (intended * 15n) / 1000n;
}

const FMT = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

/** Format kobo (bigint | number) as ₦ naira. */
export function formatNaira(kobo: bigint | number): string {
  const asNumber = typeof kobo === "bigint" ? Number(kobo) : kobo;
  return FMT.format(Math.round(asNumber) / 100);
}

/** Compact display, e.g. ₦1.2m */
export function formatCompact(kobo: bigint | number): string {
  const naira = (typeof kobo === "bigint" ? Number(kobo) : kobo) / 100;
  if (naira >= 1_000_000) return `₦${(naira / 1_000_000).toFixed(naira >= 10_000_000 ? 0 : 1)}m`;
  if (naira >= 1_000) return `₦${(naira / 1_000).toFixed(naira >= 10_000 ? 0 : 1)}k`;
  return `₦${naira.toFixed(0)}`;
}
