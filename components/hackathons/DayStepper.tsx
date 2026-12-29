"use client";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { DAY_STEPS, clampStep, stepForKey, type DayStep } from "@/lib/hackathons";
import { DayDrawing } from "./DayDrawing";

export type StepView = { id: DayStep; n: number; title: string; text: string; time?: string };

/**
 * The day of a hackathon, to move through: a slider along the day (arrow keys, Home, End, drag), the four parts as
 * buttons under it (arrow keys move between them too), and the current part's drawing and words. Before it runs in
 * the browser the first part shows.
 */
export function DayStepper({ steps }: { steps: StepView[] }) {
  const [i, setI] = useState(0);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const cur = steps[i];
  const said = (s: StepView) => `${s.n} of ${steps.length}: ${s.title}${s.time ? `, from ${s.time}` : ""}`;

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, k: number) => {
    const next = stepForKey(e.key, k);
    if (next === null) return;
    e.preventDefault();
    setI(next);
    btns.current[next]?.focus();
  };

  return (
    <div className="hk-day" style={{ "--p": i / (DAY_STEPS.length - 1) } as CSSProperties}>
      <div className="hk-track">
        <input
          type="range" className="hk-range" min={0} max={steps.length - 1} step={1} value={i}
          onChange={(e) => setI(clampStep(Number(e.target.value)))}
          aria-label="Part of the day" aria-valuetext={said(cur)}
        />
        <span className="hk-track-fill" aria-hidden="true" />
      </div>
      <ol className="hk-stops">
        {steps.map((s, k) => (
          <li key={s.id}>
            <button
              type="button" ref={(el) => { btns.current[k] = el; }}
              className={k === i ? "hk-stop is-on" : k < i ? "hk-stop is-done" : "hk-stop"}
              aria-current={k === i ? "step" : undefined}
              onClick={() => setI(k)} onKeyDown={(e) => onKey(e, k)}
            >
              <span className="hk-stop-n" aria-hidden="true">{s.n}</span>
              <span className="hk-stop-t">{s.title}</span>
              {s.time && <span className="hk-stop-time">{s.time}</span>}
            </button>
          </li>
        ))}
      </ol>
      <div className="hk-panel">
        <DayDrawing step={cur.id} />
        <div className="hk-panel-copy" aria-live="polite">
          <h3 className="hk-panel-title">{cur.title}{cur.time && <span className="hk-panel-time"> from {cur.time}</span>}</h3>
          <p>{cur.text}</p>
          <p className="hk-panel-n">Part {cur.n} of {steps.length}</p>
        </div>
      </div>
    </div>
  );
}
