/**
 * India outline for the About page: the real outer boundary from Natural Earth's India point-of-view
 * countries file (ne_10m_admin_0_countries_ind, public domain), generated into ./india-outline.ts by
 * scripts/india-outline.mjs. Outer boundary only, no state lines; the islands are drawn as small outlines.
 */
import { INDIA_ISLANDS, INDIA_MAINLAND } from "./india-outline";

type LL = [number, number]; // [lat, lon]

/** Equirectangular projection into the 0 0 420 470 viewBox. */
export const project = ([lat, lon]: LL): [number, number] => [+((lon - 67.5) * 13.4 + 8).toFixed(1), +((37.6 - lat) * 14.2 + 8).toFixed(1)];

const D = INDIA_MAINLAND;
const ISLES = INDIA_ISLANDS.join("");

const CITIES: { name: string; ll: LL; left?: boolean }[] = [
  { name: "Delhi", ll: [28.6, 77.2] }, { name: "Jaipur", ll: [26.9, 75.8], left: true }, { name: "Lucknow", ll: [26.8, 80.9] },
  { name: "Guwahati", ll: [26.1, 91.7] }, { name: "Kolkata", ll: [22.6, 88.4] }, { name: "Mumbai", ll: [19.1, 72.9], left: true },
  { name: "Pune", ll: [18.5, 73.9] }, { name: "Hyderabad", ll: [17.4, 78.5] }, { name: "Bengaluru", ll: [13.0, 77.6], left: true },
  { name: "Chennai", ll: [13.1, 80.3] }, { name: "Kochi", ll: [9.9, 76.3], left: true },
];

export function IndiaMap() {
  return (
    <svg viewBox="0 0 420 470" role="img" aria-label="Map of India with members in Delhi, Jaipur, Lucknow, Guwahati, Kolkata, Mumbai, Pune, Hyderabad, Bengaluru, Chennai, Kochi and beyond">
      <defs>
        <radialGradient id="im-glow"><stop offset="0" stopColor="var(--art-f27a1a)" stopOpacity=".22" /><stop offset="1" stopColor="var(--art-f27a1a)" stopOpacity="0" /></radialGradient>
        <linearGradient id="im-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--art-2a221c)" /><stop offset="1" stopColor="var(--art-1c1713)" /></linearGradient>
        <pattern id="im-dots" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".8" fill="var(--art-ffb877)" fillOpacity=".18" /></pattern>
      </defs>
      <ellipse cx="205" cy="250" rx="210" ry="230" fill="url(#im-glow)" />
      <path d={D} className="im-land" />
      <path d={D} fill="url(#im-dots)" />
      <path d={D} pathLength={1} className="im-edge" />
      <path d={ISLES} className="im-isle" />
      {CITIES.map((c, i) => {
        const [x, y] = project(c.ll);
        return (
          <g key={c.name} className="im-city" style={{ "--i": i } as React.CSSProperties}>
            <circle cx={x} cy={y} r="13" className="im-halo" />
            <circle cx={x} cy={y} r="5.5" className="im-core" />
            <circle cx={x} cy={y} r="2.4" className="im-hot" />
            <text x={c.left ? x - 10 : x + 10} y={y + 4} textAnchor={c.left ? "end" : "start"}>{c.name}</text>
          </g>
        );
      })}
    </svg>
  );
}
