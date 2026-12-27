/* Small hexagon-and-bulb mark, the same family as the /login scene. `steps` hexagons, `done` of them lit; the bulb
   lights when all are done. `unplugged` draws a loose wire (used on /auth/error). Decoration only. */
const HEX = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2;
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  }).join(" ");

export function AuthMark({ steps = 0, done = 0, unplugged = false }: { steps?: number; done?: number; unplugged?: boolean }) {
  const lit = steps > 0 && done >= steps;
  const spots = [[22, 30], [22, 90], [178, 30], [178, 90]].slice(0, steps);
  return (
    <svg viewBox="0 0 200 128" className={`au-mark${lit ? " is-lit" : ""}`} aria-hidden="true" focusable="false">
      <circle cx="100" cy="56" r="52" className="m-glow" />
      {spots.map(([x, y], i) => <polygon key={i} points={HEX(x, y, 18)} className={`m-hex${i < done ? " is-on" : ""}`} />)}
      <path className="m-bulb" d="M100 14c-24 0-41 18-41 40 0 15 8 25 16 33 6 6 9 12 9 20v4h32v-4c0-8 3-14 9-20 8-8 16-18 16-33 0-22-17-40-41-40z" />
      <path className="m-fil" d="M91 96V82l-5-11M109 96V82l5-11M86 71c4 6 9 6 14 0s10-6 14 0" />
      <path className="m-fil" d="M86 120h28" />
      {unplugged && <path className="m-wire" d="M100 124c0 0-10 4-30 4s-40-10-60-10" />}
    </svg>
  );
}
