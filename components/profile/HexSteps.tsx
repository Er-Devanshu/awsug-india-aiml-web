"use client";
/* How complete the profile is: one hexagon per detail from profileDetails() in lib/profile.ts (the dashboard counts the same list), lit when saved.
   What is still missing is listed as links that jump to the field and put the cursor in it. Hexagons light in turn
   once; with reduced motion they are simply shown. */
import { hexPoints } from "./parts";

export type Step = { key: string; label: string; done: boolean; /** Element id to jump to. */ target: string; hint?: string };

export function HexSteps({ steps, onJump }: { steps: Step[]; onJump: (target: string) => void }) {
  const filled = steps.filter((s) => s.done).length;
  const missing = steps.filter((s) => !s.done);
  return (
    <div className="pf-steps">
      <p className="pf-steps-line" id="pf-steps-line">
        {filled === steps.length
          ? "Your profile is complete. Thank you for filling it in."
          : `${filled} of ${steps.length} details added`}
      </p>
      <ol className="pf-hexes" aria-describedby="pf-steps-line">
        {steps.map((s, i) => (
          <li key={s.key} className={s.done ? "pf-hex pf-hex-on" : "pf-hex"} style={{ ["--i" as string]: i }}>
            <svg viewBox="0 0 44 48" aria-hidden="true"><polygon points={hexPoints(22, 24, 20)} />
              {s.done && <path d="M14 24.5l5.5 5.5L30.5 19" />}
            </svg>
            <span className="pf-hex-label">{s.label}<span className="pf-sr">{s.done ? ", added" : ", not added yet"}</span></span>
          </li>
        ))}
      </ol>
      {missing.length > 0 && (
        <div className="pf-missing">
          <p className="pf-missing-h">Still to add</p>
          <ul>
            {missing.map((s) => (
              <li key={s.key}>
                <a href={`#${s.target}`} onClick={(e) => { e.preventDefault(); onJump(s.target); }}>
                  {s.label}{s.hint ? <span className="pf-missing-hint"> · {s.hint}</span> : null}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
