// KPI number formatting. Rules agreed with the organisers (8 Dec 2026):
// - members: round DOWN to the nearest 100, compact K/M with "+" (3,092 -> "3K+", 12,480 -> "12.4K+")
// - rsvps:   round UP to the nearest 50, compact K/M with up to 2 decimals, no "+" (1,059 -> "1.1K", 1,150 -> "1.15K")
// - exact:   shown as is, with the given decimals (9, 4.6)
export type KpiKind = "members" | "rsvps" | "exact";

export type FormattedKpi = {
  /** The number the count-up animates to. */
  value: number;
  /** What the tile shows once the count-up ends (and on the server). */
  text: string;
};

const oneDecimalDown = (n: number) => (Math.floor(n * 10) / 10).toString(); // "3" not "3.0"
const twoDecimals = (n: number) => (Math.round(n * 100) / 100).toString(); // "1.1" not "1.10"

export function formatKpi(n: number, kind: KpiKind, decimals = 0): FormattedKpi {
  if (kind === "members") {
    const v = Math.floor(n / 100) * 100;
    if (v >= 1_000_000) return { value: v, text: `${oneDecimalDown(v / 1_000_000)}M+` };
    if (v >= 1_000) return { value: v, text: `${oneDecimalDown(v / 1_000)}K+` };
    return { value: v, text: `${v.toLocaleString("en-US")}+` };
  }
  if (kind === "rsvps") {
    const v = Math.ceil(n / 50) * 50;
    if (v >= 1_000_000) return { value: v, text: `${twoDecimals(v / 1_000_000)}M` };
    if (v >= 1_000) return { value: v, text: `${twoDecimals(v / 1_000)}K` };
    return { value: v, text: String(v) };
  }
  return { value: n, text: n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) };
}
