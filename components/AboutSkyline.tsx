/**
 * The About header's skyline: landmarks from across India, traced from photos (see scripts/skyline/build.mjs)
 * and drawn as gold and cream line art on the dark header.
 *
 * One row, left to right, nothing drawn over anything else: Bandra–Worli Sea Link and Howrah Bridge over the
 * water, Lotus Temple, Qutub Minar, Red Fort, Taj Mahal, Charminar, India Gate, Golden Temple over its pool,
 * Mysore Palace, Amber Fort on its hill, a South Indian gopuram, palms and trees. The Taj Mahal, India Gate and
 * Lotus Temple get shaded faces and ground shadows for depth. Animation: the lines draw in left to right, then the
 * fills fade in and the orange sun rises. Nothing moves after that.
 * The ground line is the bottom of the viewBox; the water and reflections draw below it (overflow visible).
 */
import { ROW, SCENE, type Landmark } from "./skyline-data";

const GRADS: Record<string, [string, string, number][]> = {
  lit: [["0", "#F27A1A", 0.62], [".55", "#9A4410", 0.5], ["1", "#14110F", 0.96]],
  lit2: [["0", "#D9651A", 0.45], [".6", "#6E2F0C", 0.55], ["1", "#14110F", 0.97]],
  side: [["0", "#A8481A", 0.62], [".7", "#3A1808", 0.9], ["1", "#0E0B09", 1]],
  deep: [["0", "#2B1609", 0.9], ["1", "#0B0908", 1]],
  void: [["0", "#14110F", 1], ["1", "#14110F", 1]],
  gold: [["0", "#EAB774", 0.42], [".6", "#8A5A1E", 0.4], ["1", "#14110F", 0.95]],
};

function Mark({ l, i }: { l: Landmark; i: number }) {
  const style = { "--i": i } as React.CSSProperties;
  return (
    <g id={`av-${l.name}-${i}`} className={l.gold ? "av-gold" : l.palm ? "av-palm" : undefined} style={style}>
      <path className="av-mask" d={l.o} />
      {l.faces.map((f, k) => <path key={k} className="av-face" d={f.d} style={{ fill: `url(#av-g-${f.g})` }} />)}
      {l.lines && <path pathLength={1} className="av-l" d={l.lines} />}
      <path pathLength={1} className="av-o" d={l.o} />
    </g>
  );
}

const W = SCENE.W;
const E = SCENE.waterEnd;
/** Ripple lines across the water, spread over its width. */
const RIPPLES = [[0, 284, .3], [.38, 286, .34], [.06, 293, .2], [.3, 295, .16], [.55, 291, .22], [0, 303, .14], [.2, 305, .36], [.08, 315, .26], [.48, 313, .3], [.78, 299, .18]].map(([x, y, w]) => [x * E, y, w * E]);

export function AboutSkyline() {
  const idx = (n: string) => ROW.findIndex((l) => l.name === n);
  const sx = SCENE.sunX;
  return (
      <svg viewBox={`0 50 ${W} 226`} preserveAspectRatio="xMidYMax slice" className="av-art" aria-hidden="true" focusable="false">
        <defs>
          {Object.entries(GRADS).map(([k, stops]) => (
            <linearGradient key={k} id={`av-g-${k}`} x1="0" y1="0" x2="0" y2="1">
              {stops.map(([o, c, a]) => <stop key={o} offset={o} stopColor={c} stopOpacity={a} />)}
            </linearGradient>
          ))}
          <radialGradient id="av-g-dome" cx=".68" cy=".3" r=".9">
            <stop offset="0" stopColor="#FFB066" stopOpacity=".72" /><stop offset=".5" stopColor="#C2581A" stopOpacity=".45" /><stop offset="1" stopColor="#14110F" stopOpacity=".92" />
          </radialGradient>
          <linearGradient id="av-g-cyl" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#14110F" stopOpacity=".95" /><stop offset=".62" stopColor="#E8862E" stopOpacity=".72" /><stop offset="1" stopColor="#14110F" stopOpacity=".95" />
          </linearGradient>
          <linearGradient id="av-sun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FF9A3D" /><stop offset=".5" stopColor="#E0620F" stopOpacity=".95" /><stop offset=".9" stopColor="#8A3A0E" stopOpacity=".2" /><stop offset="1" stopColor="#14110F" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="av-halo"><stop offset="0" stopColor="#F27A1A" stopOpacity=".3" /><stop offset="1" stopColor="#F27A1A" stopOpacity="0" /></radialGradient>
          <linearGradient id="av-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <mask id="av-refl" maskUnits="userSpaceOnUse" x="0" y="276" width={W} height="60"><rect x="0" y="276" width={W} height="60" fill="url(#av-fade)" /></mask>
          <clipPath id="av-above"><rect x="-400" y="-200" width={W + 800} height="476" /></clipPath>
          <filter id="av-blur" x="-20%" y="-200%" width="140%" height="500%"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>

        <g clipPath="url(#av-above)">
          <g className="av-sun">
            <circle cx={sx} cy="214" r="160" fill="url(#av-halo)" />
            <circle cx={sx} cy="206" r="96" fill="url(#av-sun)" />
          </g>
        </g>

        {/* water under the two bridges and the Golden Temple's pool, with reflections */}
        <g className="av-water">
          {RIPPLES.map(([x, y, w], i) => <path key={i} d={`M${x.toFixed(1)} ${y}h${w.toFixed(1)}`} />)}
          <path d={`M${SCENE.poolX + 6} 284h${SCENE.poolEnd - SCENE.poolX - 12}M${SCENE.poolX + 16} 292h${(SCENE.poolEnd - SCENE.poolX) * 0.5}M${SCENE.poolX + 10} 300h${(SCENE.poolEnd - SCENE.poolX) * 0.35}`} />
        </g>
        <g mask="url(#av-refl)" className="av-refl">
          {["sealink", "howrah", "golden"].map((n) => <use key={n} href={`#av-${n}-${idx(n)}`} transform="matrix(1 0 0 -1 0 552)" />)}
        </g>

        <g>
          <g className="av-shadows">
            {ROW.filter((l) => l.shadow).map((l) => <ellipse key={l.name} {...l.shadow} filter="url(#av-blur)" />)}
          </g>
          <g className="av-lines av-front">
            <path pathLength={1} className="av-l" d={SCENE.hill} />
            {ROW.map((l, i) => <Mark key={`${l.name}${i}`} l={l} i={i} />)}
            <path pathLength={1} className="av-o av-ground" d={SCENE.ground} />
          </g>
        </g>

        <g className="av-birds">
          <path d={`M${sx + 70} 88q5-5 9-1q4-6 10-3`} />
          <path d={`M${sx + 100} 70q4-4 8-1q4-5 9-3`} />
          <path d={`M${sx + 124} 98q4-4 7-1q3-4 8-2`} />
          <path d={`M${sx - 380} 130q4-4 8-1q4-5 9-3`} />
        </g>
      </svg>
  );
}
