// KPI number formatting. Rule from Devanshu (10 Dec 2026), for members and RSVPs alike:
// - round DOWN to the nearest 100 and add "+" (3,110 -> "3,100+")
// - except within 5 of the next hundred, which it rounds up to (3,195 or 3,199 -> "3,200+"; Devanshu, 15 Dec 2026)
// - full form with thousands separators (3,110 -> "3,100+"; 1,059 -> "1,000+"), shown when the tile is wide enough
// - short form with K/M (3,110 -> "3.1K+"; 1,059 -> "1K+"), shown on narrow tiles
// - exact: shown as is, with the given decimals (11, 4.6)
type KpiKind = "members" | "rsvps" | "exact";

type FormattedKpi = {
  /** The number the count-up animates to. */
  value: number;
  /** Short text, e.g. "3.1K+" (and the only text for "exact"). */
  text: string;
  /** Full text, e.g. "3,100+". */
  full: string;
};

const oneDecimalDown = (n: number) => (Math.floor(n * 10) / 10).toString(); // "3" not "3.0"

export function formatKpi(n: number, kind: KpiKind, decimals = 0): FormattedKpi {
  if (kind === "exact") {
    const text = n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
    return { value: n, text, full: text };
  }
  const v = Math.floor((n + 5) / 100) * 100;
  const full = `${v.toLocaleString("en-US")}+`;
  if (v >= 1_000_000) return { value: v, text: `${oneDecimalDown(v / 1_000_000)}M+`, full };
  if (v >= 1_000) return { value: v, text: `${oneDecimalDown(v / 1_000)}K+`, full };
  return { value: v, text: full, full };
}
