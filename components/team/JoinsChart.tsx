/* People who joined per month, the last 12 months (or per week, with span and caption), as columns with the number on each. HTML, not a scaled SVG, so the
   labels stay readable at every width. The list carries the full text for screen readers. */
import type { MonthCount } from "@/lib/team";

export function JoinsChart({ months, span = "months", caption = "The outlined month is this month, so far." }: {
  months: MonthCount[];
  /** What each column is ("months", or "weeks" for the Super admin overview). */
  span?: string;
  caption?: string;
}) {
  /* Narrow charts drop the year from month labels ("Jan 2026" → "Jan"); week labels stay as they are. */
  const short = (label: string) => (span === "months" ? label.replace(/ \d{4}$/, "") : label);
  const max = Math.max(1, ...months.map((m) => m.count));
  const total = months.reduce((n, m) => n + m.count, 0);
  return (
    <figure className="tm-joins">
      <ol className="tm-cols" aria-label={`${total.toLocaleString("en-IN")} joined in the last ${months.length} ${span}`}>
        {months.map((m, i) => (
          <li key={m.key} className={i === months.length - 1 ? "is-now" : undefined}>
            <span className="tm-col-n" aria-hidden="true">{m.count > 0 ? m.count.toLocaleString("en-IN") : ""}</span>
            <span className="tm-col" style={{ height: `${m.count > 0 ? Math.max(4, Math.round((m.count / max) * 100)) : 0}%` }} aria-hidden="true" />
            <span className="tm-col-m" aria-hidden="true">
              {short(m.label) === m.label ? m.label : <><span className="tm-col-full">{m.label}</span><span className="tm-col-short">{short(m.label)}</span></>}
            </span>
            <span className="sr-only">{m.label}: {m.count} joined</span>
          </li>
        ))}
      </ol>
      <figcaption className="mx-small">{caption}</figcaption>
    </figure>
  );
}
