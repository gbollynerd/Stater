// All stored monetary amounts are BigInt in the smallest unit of the BASE
// currency (NGN kobo). The user's preferred currency only affects display and
// input: we convert NGN <-> preferred currency with a fixed demo rate table.

export type CurrencyCode = "NGN" | "USD" | "GBP" | "EUR" | "GHS" | "KES";

// Units of the currency per 1 NGN (demo rates).
const RATES: Record<string, number> = {
  NGN: 1,
  USD: 0.00064,
  GBP: 0.00051,
  EUR: 0.00059,
  GHS: 0.0095,
  KES: 0.083,
};

const DECIMALS: Record<string, number> = { NGN: 0, KES: 0, USD: 2, GBP: 2, EUR: 2, GHS: 2 };

export function toKobo(naira: number): bigint {
  return BigInt(Math.round(naira * 100));
}

export function feeFor(intended: bigint): bigint {
  // Platform fee: 1.5% (giver covers).
  return (intended * 15n) / 1000n;
}

/** Convert an amount typed in the user's currency into NGN kobo (base). */
export function currencyToKobo(amount: number, code: string): bigint {
  const rate = RATES[code] ?? 1;
  const naira = amount / rate; // currency -> NGN
  return BigInt(Math.round(naira * 100));
}

/** Convert NGN kobo (base) into a number in the given currency. */
export function koboToCurrency(kobo: bigint | number, code: string): number {
  const rate = RATES[code] ?? 1;
  const naira = (typeof kobo === "bigint" ? Number(kobo) : kobo) / 100;
  return naira * rate;
}

/** Format stored NGN kobo in the given display currency (converted). */
export function formatMoney(kobo: bigint | number, code: string = "NGN"): string {
  const value = koboToCurrency(kobo, code);
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency: code,
      maximumFractionDigits: DECIMALS[code] ?? 2,
      minimumFractionDigits: 0,
    }).format(value);
  } catch {
    return value.toFixed(DECIMALS[code] ?? 2);
  }
}

/** Format a value already expressed in `code` (e.g. a user-entered amount). */
export function formatCurrencyAmount(value: number, code: string = "NGN"): string {
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency: code,
      maximumFractionDigits: DECIMALS[code] ?? 2,
      minimumFractionDigits: 0,
    }).format(value || 0);
  } catch {
    return (value || 0).toFixed(DECIMALS[code] ?? 2);
  }
}

export function currencyDecimals(code: string): number {
  return DECIMALS[code] ?? 2;
}

// Back-compat: NGN-specific formatter used by church (NGN-settled) surfaces.
export function formatNaira(kobo: bigint | number): string {
  return formatMoney(kobo, "NGN");
}

export function formatCompact(kobo: bigint | number): string {
  const naira = (typeof kobo === "bigint" ? Number(kobo) : kobo) / 100;
  if (naira >= 1_000_000) return `₦${(naira / 1_000_000).toFixed(naira >= 10_000_000 ? 0 : 1)}m`;
  if (naira >= 1_000) return `₦${(naira / 1_000).toFixed(naira >= 10_000 ? 0 : 1)}k`;
  return `₦${naira.toFixed(0)}`;
}
