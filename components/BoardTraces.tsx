"use client";
import { Fragment, useEffect, useRef } from "react";

/**
 * The circuit texture behind the focus board: faint PCB traces with vias and pads, small orange pulses
 * running along some traces at different speeds, and nodes that blink like status lights. Pure SVG + CSS
 * (stroke-dashoffset). Animations run only while the board is on screen; still under reduced motion.
 * Traces come from a fixed seed, so server and browser draw the same picture.
 */
const W = 1400, H = 800;
function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }
const r = rng(20261209);
const snap = (v: number) => Math.round(v / 20) * 20;

type Trace = { d: string; nodes: [number, number][]; end: [number, number]; start: [number, number] };
const TRACES: Trace[] = Array.from({ length: 26 }, (_, i) => {
  const horizontal = i % 5 !== 4;
  let x = snap(r() * W * (horizontal ? 0.7 : 1)), y = snap(r() * H * (horizontal ? 1 : 0.6));
  const start: [number, number] = [x, y];
  const nodes: [number, number][] = [start];
  let d = `M${x} ${y}`;
  for (let s = 0; s < 3; s++) {
    const run = snap(80 + r() * 260);
    if (horizontal) x += run; else y += run;
    d += `L${x} ${y}`;
    const j = (r() < 0.5 ? -1 : 1) * snap(20 + r() * 40);
    if (horizontal) { x += Math.abs(j); y += j; } else { y += Math.abs(j); x += j; }
    d += `L${x} ${y}`;
    nodes.push([x, y]);
  }
  const tail = snap(40 + r() * 120);
  if (horizontal) x += tail; else y += tail;
  d += `L${x} ${y}`;
  nodes.push([x, y]);
  return { d, nodes, start, end: [x, y] };
});
const PADS = Array.from({ length: 14 }, () => [snap(r() * W), snap(r() * H)] as const);
/** Every via and bend is also a small light. Own rhythm and start for each, so the board blinks like real hardware: x, y, seconds, offset. */
const LEDS = TRACES.flatMap((t) => t.nodes).map(([x, y]) => [x, y, Math.round(28 + r() * 34) / 10, Math.round(r() * 60) / 10] as const);

export function BoardTraces() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("fx-live", e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <svg ref={ref} className="fx-bg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <g className="fx-bg-traces">
        {TRACES.map((t, i) => <path key={i} d={t.d} />)}
      </g>
      <g className="fx-bg-pads">
        {PADS.map(([x, y], i) => <rect key={i} x={x - 7} y={y - 4} width="14" height="8" rx="1.5" />)}
      </g>
      <g className="fx-bg-vias">
        {TRACES.map((t, i) => (
          <Fragment key={i}>
            <circle cx={t.start[0]} cy={t.start[1]} r="3.2" />
            <circle cx={t.end[0]} cy={t.end[1]} r="3.2" />
          </Fragment>
        ))}
      </g>
      <g className="fx-leds">
        {LEDS.map(([x, y, s, w], i) => (
          <g key={i} style={{ "--s": `${s}s`, "--w": `${-w}s` } as React.CSSProperties}>
            <circle cx={x} cy={y} r="10" className="fx-halo" /><circle cx={x} cy={y} r="4.4" />
          </g>
        ))}
      </g>
      <g className="fx-bg-pulses">
        {TRACES.filter((_, i) => i % 2 === 0).map((t, i) => (
          <path key={i} d={t.d} pathLength={1000} style={{ "--k": i, "--s": `${4 + ((i * 7) % 6)}s` } as React.CSSProperties} />
        ))}
      </g>
    </svg>
  );
}
