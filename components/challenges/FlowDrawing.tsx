import type { CSSProperties, ReactNode } from "react";

const at = (d: number): CSSProperties => ({ ["--d" as string]: d });

/** The four stops, each drawn around its own centre (0, 0) inside a ring of radius 86. */
const STOPS: ReactNode[] = [
  /* 1. The brief: a sheet with a folded corner and ruled lines that fill in */
  <>
    <path className="chl-ink chl-ink-fill" d="M-35 -50h52l20 20v82h-72z" />
    <path className="chl-ink" d="M17 -50v20h20" />
    <path className="chl-line chl-line-1" d="M-22 -14h44" />
    <path className="chl-line chl-line-2" d="M-22 2h36" />
    <path className="chl-line chl-line-3" d="M-22 18h44" />
    <circle className="chl-accent" cx="-18" cy="36" r="5" />
  </>,
  /* 2. Build: blocks stacking into a small structure */
  <>
    <rect className="chl-ink chl-ink-fill" x="-46" y="22" width="44" height="30" rx="5" />
    <rect className="chl-ink chl-ink-fill" x="2" y="22" width="44" height="30" rx="5" />
    <rect className="chl-ink chl-ink-fill" x="-22" y="-12" width="44" height="30" rx="5" />
    <rect className="chl-block chl-accent" x="-22" y="-46" width="44" height="30" rx="5" />
    <path className="chl-ink" d="M-52 56h104" />
  </>,
  /* 3. Send: a link card heading out */
  <>
    <g className="chl-card">
      <rect className="chl-ink chl-ink-fill" x="-50" y="-30" width="92" height="60" rx="10" />
      <path className="chl-ink" d="M-17 7l14-14M-23 1l-5 5a8 8 0 0 0 11 11l5-5M3 -1l5-5a8 8 0 0 0-11-11l-5 5" />
    </g>
    <path className="chl-accent-line" d="M48 0h26M64 -10l10 10-10 10" />
  </>,
  /* 4. Results: shared builds listed by username, one marked as picked */
  <>
    <rect className="chl-ink chl-ink-fill" x="-44" y="-48" width="88" height="96" rx="10" />
    <rect className="chl-row-pick" x="-36" y="-38" width="72" height="22" rx="6" />
    <path className="chl-check" d="M-30 -27l5 5 9-10" />
    <path className="chl-line" d="M-8 -27h34M-28 0h54M-28 22h44" />
  </>,
];

/** Two arrangements of the same drawing: a row on wide screens, a loop of two by two on phones (CSS shows one). */
const LAYOUTS = {
  wide: { box: "0 50 1200 200", road: "M40 150 C120 150 110 150 150 150 S 300 70 450 150 S 600 230 750 150 S 900 70 1050 150 S 1130 150 1160 150", at: [[150, 150], [450, 150], [750, 150], [1050, 150]] },
  grid: { box: "40 50 560 480", road: "M50 150 H450 C580 150 580 430 450 430 H60", at: [[150, 150], [450, 150], [450, 430], [150, 430]] },
} as const;

/**
 * "How a challenge goes" as one drawing: brief, build, send, results, joined by a road that a short bright stretch
 * travels along, lighting each stop as it passes. Nothing turns; under reduced motion the road and stops stay still,
 * all lit (app/styles/challenges.css, .chl-flow). Decorative: the steps are written out in the list under it.
 */
export function FlowDrawing() {
  return (
    <>
      {(Object.keys(LAYOUTS) as (keyof typeof LAYOUTS)[]).map((k) => {
        const l = LAYOUTS[k];
        return (
          <svg key={k} className={`chl-flow chl-flow--${k}`} viewBox={l.box} aria-hidden="true" focusable="false">
            <path className="chl-road" d={l.road} />
            <path className="chl-road-run" d={l.road} pathLength={100} />
            {STOPS.map((s, i) => (
              <g key={i} className="chl-stop" style={at(i)} transform={`translate(${l.at[i][0]} ${l.at[i][1]})`}>
                <circle className="chl-stop-ring" r="86" />
                <circle className="chl-stop-lit" r="86" />
                {s}
              </g>
            ))}
          </svg>
        );
      })}
    </>
  );
}
