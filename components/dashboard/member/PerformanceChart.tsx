"use client";
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { fmt, periodTotal, shortDate, zeroPeriods, type Period } from "@/lib/dashboard";

/* Points per two-week period: stacked bars (quiz, challenge, blog) or a running-total line. Drawn by hand.
   The SVG only holds shapes (stretched to the plot with preserveAspectRatio="none", strokes non-scaling); every
   label is HTML in rem, so text stays readable on a 360 px phone. One tab stop for the periods (roving tabindex). */

const SOURCES = [
  { key: "quiz", label: "Quiz" },
  { key: "challenge", label: "Challenge" },
  { key: "blog", label: "Blog" },
] as const;

/** "26 Jul" for the last day of a two-week period starting on `iso`. */
function endOf(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  d.setUTCDate(d.getUTCDate() + 13);
  return shortDate(d.toISOString().slice(0, 10));
}
const rangeOf = (p: Period) => {
  const a = shortDate(p.starts_on), b = endOf(p.starts_on);
  return a && b ? `${a} – ${b}` : a || "Unknown dates";
};
const nameOf = (p: Period) => (p.active === null ? `This period (in progress), ${rangeOf(p)}` : rangeOf(p));

/** 0 and about four rounded steps above the largest value. */
function niceTicks(max: number): { top: number; ticks: number[] } {
  if (max <= 0) return { top: 0, ticks: [0] };
  const raw = max / 4;
  const p = 10 ** Math.floor(Math.log10(raw));
  const n = raw / p;
  const step = Math.max(1, (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 && p >= 10 ? 2.5 : n <= 5 ? 5 : 10) * p);
  const top = Math.ceil(max / step) * step;
  return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) };
}

function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setInView(true);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

export function PerformanceChart({ periods }: { periods: Period[] }) {
  const list = useMemo(() => (periods.length ? periods : zeroPeriods()), [periods]);
  const n = list.length;
  const totals = list.map(periodTotal);
  const running = totals.reduce<number[]>((acc, t, i) => (acc.push((acc[i - 1] ?? 0) + t), acc), []);
  const empty = totals.every((t) => t === 0);

  const [mode, setMode] = useState<"period" | "running">("period");
  const [sel, setSel] = useState(n - 1); // roving tab stop
  const [tip, setTip] = useState<number | null>(null);
  const [live, setLive] = useState("");
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const [ref, inView] = useInView<HTMLElement>();

  const isRunning = mode === "running" && !empty;
  const { top, ticks } = niceTicks(isRunning ? running[n - 1] ?? 0 : Math.max(0, ...totals));
  const y = (v: number) => (top ? 100 - (v / top) * 100 : 100);
  const W = n * 10;

  const describe = (i: number) => {
    const p = list[i];
    const parts = SOURCES.map((s) => `${s.label} ${fmt(p[s.key])}`).join(", ");
    return `${nameOf(p)}. ${parts}. Total ${fmt(totals[i])} points.${isRunning ? ` Running total ${fmt(running[i])}.` : ""}`;
  };

  const move = (i: number) => {
    const next = Math.max(0, Math.min(n - 1, i));
    setSel(next);
    btns.current[next]?.focus();
  };
  const onKey = (e: KeyboardEvent) => {
    const k = e.key;
    if (k === "ArrowRight" || k === "ArrowDown") move(sel + 1);
    else if (k === "ArrowLeft" || k === "ArrowUp") move(sel - 1);
    else if (k === "Home") move(0);
    else if (k === "End") move(n - 1);
    else return;
    e.preventDefault();
  };

  const area = `M5,100 ${running.map((v, i) => `L${i * 10 + 5},${y(v)}`).join(" ")} L${W - 5},100 Z`;
  const line = running.map((v, i) => `${i ? "L" : "M"}${i * 10 + 5},${y(v)}`).join(" ");
  const shown = tip ?? null;

  return (
    <section ref={ref} id="md-performance" className={`md-card mdc${inView ? " is-in" : ""}`} aria-labelledby="md-performance-h">
      <div className="mdc-head">
        <div>
          <h2 id="md-performance-h" className="md-card-h">Your points</h2>
          <p className="md-card-sub">The last {n} periods. Each period is two weeks.</p>
        </div>
        {!empty && (
          <div className="mdc-switch" role="group" aria-label="Chart view">
            <button type="button" aria-pressed={mode === "period"} onClick={() => setMode("period")}>Per period</button>
            <button type="button" aria-pressed={mode === "running"} onClick={() => setMode("running")}>Running total</button>
          </div>
        )}
      </div>

      {!empty && (
        <ul className="mdc-legend" aria-hidden="true">
          {isRunning ? (
            <li><i className="mdc-key-line" />Running total</li>
          ) : (
            SOURCES.map((s) => <li key={s.key}><i className={`mdc-key mdc-${s.key}`} />{s.label}</li>)
          )}
        </ul>
      )}

      <div className="mdc-chart" style={{ ["--n" as string]: n }}>
        <div className="mdc-y" aria-hidden="true">
          {ticks.map((t) => <span key={t} style={{ bottom: `${100 - y(t)}%` }}>{fmt(t)}</span>)}
        </div>

        <div className="mdc-plot" onMouseLeave={() => setTip(null)}>
          <svg className="mdc-svg" viewBox={`0 0 ${W} 100`} preserveAspectRatio="none" aria-hidden="true" focusable="false">
            {(empty ? [25, 50, 75] : ticks.slice(1).map((t) => 100 - y(t))).map((h) => (
              <line key={h} className="mdc-grid" x1="0" x2={W} y1={100 - h} y2={100 - h} vectorEffect="non-scaling-stroke" />
            ))}
            {!empty && !isRunning && list.map((p, i) => {
              let base = 100;
              return (
                <g key={p.starts_on || i} className={`mdc-col${p.active === null ? " is-now" : ""}`} style={{ ["--i" as string]: i }}>
                  {SOURCES.map((s) => {
                    const v = p[s.key];
                    if (!v) return null;
                    const h = (v / top) * 100;
                    base -= h;
                    return <rect key={s.key} className={`mdc-${s.key}`} x={i * 10 + 2.2} width="5.6" y={base} height={h} vectorEffect="non-scaling-stroke" />;
                  })}
                </g>
              );
            })}
            {isRunning && (
              <g className="mdc-run">
                <path className="mdc-area" d={area} />
                <path className="mdc-line" d={line} vectorEffect="non-scaling-stroke" />
              </g>
            )}
            <line className="mdc-base" x1="0" x2={W} y1="100" y2="100" vectorEffect="non-scaling-stroke" />
          </svg>

          {isRunning && running.map((v, i) => (
            <span key={i} aria-hidden="true" className={`mdc-dot${shown === i ? " is-on" : ""}`} style={{ left: `${((i + 0.5) / n) * 100}%`, bottom: `${100 - y(v)}%` }} />
          ))}

          {empty ? (
            <p className="mdc-zero">Your points will show here after your first quiz. The first quiz is on the way.</p>
          ) : (
            <>
              <div className="mdc-hits" role="group" aria-label="Periods. Use the arrow keys to move between them." onKeyDown={onKey}
                onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setTip(null); }}>
                {list.map((p, i) => (
                  <button key={p.starts_on || i} type="button" ref={(el) => { btns.current[i] = el; }}
                    tabIndex={i === sel ? 0 : -1} aria-label={nameOf(p)} aria-current={p.active === null ? "date" : undefined}
                    className={shown === i ? "is-on" : undefined}
                    onMouseEnter={() => setTip(i)}
                    onFocus={() => { setSel(i); setTip(i); setLive(describe(i)); }} />
                ))}
              </div>
              {shown !== null && list[shown] && (
                <div className="mdc-tip" aria-hidden="true"
                  style={{ left: `${((shown + 0.5) / n) * 100}%`, ["--shift" as string]: n > 1 ? `${-(shown / (n - 1)) * 100}%` : "-50%" }}>
                  <strong>{list[shown].active === null ? "This period (in progress)" : rangeOf(list[shown])}</strong>
                  {list[shown].active === null && <span className="mdc-tip-sub">{rangeOf(list[shown])}</span>}
                  <ul>
                    {SOURCES.map((s) => (
                      <li key={s.key}><i className={`mdc-key mdc-${s.key}`} />{s.label}<b>{fmt(list[shown][s.key])}</b></li>
                    ))}
                    <li className="mdc-tip-total">Total<b>{fmt(totals[shown])}</b></li>
                    {isRunning && <li className="mdc-tip-total">Running total<b>{fmt(running[shown])}</b></li>}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>

        <div className="mdc-x" aria-hidden="true">
          {list.map((p, i) => <span key={p.starts_on || i} className={p.active === null ? "is-now" : undefined}>{shortDate(p.starts_on)}</span>)}
        </div>
      </div>

      <p className="mdc-sr" aria-live="polite">{live}</p>
      <table className="mdc-sr">
        <caption>Your points in each two-week period, oldest first</caption>
        <thead>
          <tr><th scope="col">Period</th>{SOURCES.map((s) => <th key={s.key} scope="col">{s.label}</th>)}<th scope="col">Total</th><th scope="col">Running total</th></tr>
        </thead>
        <tbody>
          {list.map((p, i) => (
            <tr key={p.starts_on || i}>
              <th scope="row">{nameOf(p)}</th>
              {SOURCES.map((s) => <td key={s.key}>{fmt(p[s.key])}</td>)}
              <td>{fmt(totals[i])}</td><td>{fmt(running[i])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
