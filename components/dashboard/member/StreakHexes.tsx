"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CountUp } from "@/components/CountUp";
import { shortDate, zeroPeriods, type Period, type Streak } from "@/lib/dashboard";

/* One hexagon per two-week period, oldest first: lit = took part, unlit = no activity, dashed = this period (still
   open, never shown as failed). Current and best streak count up once; hexagons light in turn once on view. */

/** Points for a pointy-top hexagon of radius r centred on (cx, cy). */
const hexPoints = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90);
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
const OUTER = hexPoints(50, 57.735, 46);
const INNER = hexPoints(50, 57.735, 16);

const periodsText = (n: number) => `${n === 1 ? "period" : "periods"} in a row`;

export function StreakHexes({ streak, periods }: { streak: Streak; periods: Period[] }) {
  const list = useMemo(() => (periods.length ? periods : zeroPeriods()).slice(-12), [periods]);
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setInView(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const by = shortDate(streak.period_ends_on);
  const line = streak.done_this_period
    ? "You've kept your streak for this period."
    : streak.current === 0 && streak.best === 0
      ? "Take part in your first quiz, challenge or blog to start a streak."
      : `Take part in a quiz, challenge or blog${by ? ` by ${by}` : ""} to ${streak.current > 0 ? "keep your streak going" : "start a new streak"}.`;

  let lit = 0;
  return (
    <section ref={ref} id="md-streak" className={`md-card mds${inView ? " is-in" : ""}`} aria-labelledby="md-streak-h">
      <h2 id="md-streak-h" className="md-card-h">Your streak</h2>
      <p className="md-card-sub">A period is two weeks. Take part once in a period to keep your streak.</p>

      <dl className="mds-stats">
        <div className="mds-stat">
          <dt>Current streak</dt>
          <dd><b><CountUp to={streak.current} text={String(streak.current)} /></b> {periodsText(streak.current)}</dd>
        </div>
        <div className="mds-stat">
          <dt>Best streak</dt>
          <dd><b><CountUp to={streak.best} text={String(streak.best)} /></b> {periodsText(streak.best)}</dd>
        </div>
      </dl>

      <ol className="mds-hexes" aria-label={`The last ${list.length} periods, oldest first`}>
        {list.map((p, i) => {
          const state = p.active === null ? "now" : p.active ? "lit" : "off";
          const glow = state === "lit" || (state === "now" && streak.done_this_period);
          const order = glow ? lit++ : 0;
          const from = shortDate(p.starts_on);
          const text = state === "now"
            ? `This period${from ? `, from ${from}` : ""}: ${streak.done_this_period ? "took part" : "in progress"}`
            : `Period from ${from || "an unknown date"}: ${state === "lit" ? "took part" : "no activity"}`;
          return (
            <li key={p.starts_on || i} className={`mds-hex is-${state}${state === "now" && streak.done_this_period ? " is-done" : ""}`} style={{ ["--o" as string]: order }}>
              <svg viewBox="0 0 100 115.47" aria-hidden="true" focusable="false">
                <polygon className="mds-shape" points={OUTER} />
                {glow && <polygon className="mds-core" points={INNER} />}
              </svg>
              <span className="mds-sr">{text}</span>
            </li>
          );
        })}
      </ol>

      <ul className="mds-legend" aria-hidden="true">
        <li><i className="is-lit" />Took part</li>
        <li><i className="is-off" />No activity</li>
        <li><i className="is-now" />This period</li>
      </ul>

      <p className="mds-line">{line}</p>
    </section>
  );
}
