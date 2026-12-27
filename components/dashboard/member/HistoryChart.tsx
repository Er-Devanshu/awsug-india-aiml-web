"use client";
/* Points history: a step line of the running total, level thresholds as thin labelled lines, and one marker per
   result (circle quiz, square challenge, triangle blog; hollow when it earned no points). Hover, focus or tap a
   marker to read it in the line under the chart. A table with every result is there for screen readers. */
import { useEffect, useRef, useState } from "react";
import { fmt, pts, shortDate, SOURCE_LABEL, type HistoryPoint } from "@/lib/dashboard";

const H = 240, PL = 8, PR = 12, PT = 18, PB = 30;

function Marker({ source, x, y, hollow }: { source: string; x: number; y: number; hollow: boolean }) {
  const cls = `mx-mk mx-mk-${SOURCE_LABEL[source] ? source : "other"}${hollow ? " is-hollow" : ""}`;
  if (source === "challenge") return <rect className={cls} x={x - 5} y={y - 5} width={10} height={10} />;
  if (source === "blog") return <polygon className={cls} points={`${x},${y - 6.5} ${x + 6.5},${y + 5} ${x - 6.5},${y + 5}`} />;
  return <circle className={cls} cx={x} cy={y} r={5.5} />;
}

export function HistoryChart({ start, points, from, to, levels }: {
  start: number; points: HistoryPoint[]; from: number; to: number; levels: { level: number; min: number }[];
}) {
  const [sel, setSel] = useState(points.length - 1);
  // Draw at the box's real width, so text stays readable on a phone instead of shrinking with the picture.
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(720);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const last = points.at(-1)?.total ?? start;
  const next = levels.find((l) => l.min > last);
  const top = Math.max(last, next?.min ?? 0, 10) * 1.08;
  const bottom = start > top * 0.4 ? Math.floor(start * 0.85) : 0; // zoom in when the window starts high
  const x = (t: number) => PL + ((t - from) / Math.max(1, to - from)) * (W - PL - PR);
  const y = (v: number) => PT + (1 - (v - bottom) / Math.max(1, top - bottom)) * (H - PT - PB);

  let d = `M${x(from).toFixed(1)},${y(start).toFixed(1)}`;
  let prev = start;
  for (const p of points) { d += ` H${x(p.t).toFixed(1)}`; if (p.total !== prev) d += ` V${y(p.total).toFixed(1)}`; prev = p.total; }
  d += ` H${x(to).toFixed(1)}`;

  // Month ticks: the 1st of each month inside the window.
  const ticks: number[] = [];
  const m = new Date(from);
  m.setUTCDate(1); m.setUTCMonth(m.getUTCMonth() + 1); m.setUTCHours(0, 0, 0, 0);
  for (; m.getTime() < to; m.setUTCMonth(m.getUTCMonth() + 1)) ticks.push(m.getTime());
  const month = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "Asia/Kolkata" });
  const shownLevels = levels.filter((l) => l.min > bottom && l.min < top);
  const p = points[sel];

  return (
    <div className="mx-chart" ref={box}>
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Running total of your points, from ${fmt(start)} to ${fmt(last)}. Each result is a marker; the table below lists them.`}>
        {ticks.map((t) => (
          <g key={t}>
            <line className="mx-gl" x1={x(t)} x2={x(t)} y1={PT} y2={H - PB} />
            <text className="mx-axis" x={x(t)} y={H - 10} textAnchor="middle">{month.format(t)}</text>
          </g>
        ))}
        {shownLevels.map((l) => (
          <g key={l.level}>
            <line className="mx-thr" x1={PL} x2={W - PR} y1={y(l.min)} y2={y(l.min)} />
            <text className="mx-thr-t" x={PL + 2} y={y(l.min) - 5}>Level {l.level} · {fmt(l.min)}</text>
          </g>
        ))}
        <path className="mx-line" d={d} />
        <text className="mx-end" x={x(points.at(-1)?.t ?? to) - 10} y={y(last) - 10} textAnchor="end">{fmt(last)}</text>
        {points.map((q, i) => (
          <g key={q.id} className={i === sel ? "mx-pt is-sel" : "mx-pt"} tabIndex={0} role="button"
            aria-label={`${shortDate(q.at)}, ${q.title}, ${q.points ? `${pts(q.points)}` : "took part, no points"}, total ${fmt(q.total)}`}
            onMouseEnter={() => setSel(i)} onFocus={() => setSel(i)} onClick={() => setSel(i)}>
            <circle className="mx-hit" cx={x(q.t)} cy={y(q.total)} r={14} />
            <Marker source={q.source} x={x(q.t)} y={y(q.total)} hollow={q.points === 0} />
          </g>
        ))}
      </svg>
      <p className="mx-readout" aria-live="polite">
        {p ? <><b>{shortDate(p.at)}</b> · {p.title} · {p.points ? `+${pts(p.points)}` : "took part, no points"} · total {fmt(p.total)}</> : null}
      </p>
      <table className="sr-only">
        <caption>Your results in this period</caption>
        <thead><tr><th scope="col">Date</th><th scope="col">Result</th><th scope="col">Points</th><th scope="col">Total after</th></tr></thead>
        <tbody>{points.map((q) => <tr key={q.id}><td>{shortDate(q.at)}</td><td>{q.title}</td><td>{fmt(q.points)}</td><td>{fmt(q.total)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
