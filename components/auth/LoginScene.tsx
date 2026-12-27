"use client";
/* The /login scene: a laptop with our real logo on its screen and the six focus areas from lib/site.ts wired to it
   (the same areas and line glyphs as the Home services map). The screen changes by itself: the logo, then each area
   in turn, about 3 s each, in a loop; the matching tile and wire light at the same moment. Pointing at or tapping a
   tile jumps to it and the loop carries on from there. Pointing at or focusing a sign-in button (LoginButtons sets
   data-hot / data-busy on the .lg wrapper) shows the logo with its bulb lit.
   The loop pauses when the tab is hidden or the scene is off screen; Escape stops it for good (as on the Home event
   scene); reduced motion shows the logo, still. Hidden from screen readers; sign-in never depends on any of it. */
import { useEffect, useId, useRef, useState } from "react";
import { LOGO_ART } from "@/components/logo-art";
import { Glyph, type GlyphName } from "@/components/services-map/ServiceGlyphs";
import { focus } from "@/lib/site";

const [data, ml, gen, agents] = focus.pipeline;
/* Same areas and glyphs as components/services-map/nodes.ts. x,y: the tile's centre. */
const TOPICS: { title: string; glyph: GlyphName; x: number; y: number }[] = [
  { title: data.title, glyph: "data", x: 98, y: 82 },
  { title: ml.title, glyph: "model", x: 90, y: 210 },
  { title: gen.title, glyph: "spark", x: 98, y: 338 },
  { title: agents.title, glyph: "agent", x: 722, y: 82 },
  { title: focus.guard.title, glyph: "guardrail", x: 730, y: 210 },
  { title: focus.loop.title, glyph: "pipeline", x: 722, y: 338 },
];
const TW = 180, TH = 60;
const LX = 410, LY = 200; // laptop screen centre
const SW = 300, SH = 204; // screen size
const STEP_MS = 3000;
const LOGO_IDS = ["hexgrad", "glow", "hexclip", "cm"];

const split = (t: string) => (t.includes(" & ") ? [t.slice(0, t.indexOf(" & ") + 2), t.slice(t.indexOf(" & ") + 3)] : t.length > 12 && t.includes(" ") ? [t.slice(0, t.indexOf(" ")), t.slice(t.indexOf(" ") + 1)] : [t]);
const css = (o: Record<string, string | number>) => o as React.CSSProperties;

/* Each topic screen: the area's glyph, large; its name; and a small moving picture of what the area does. */
function TopicScreen({ i, on }: { i: number; on: boolean }) {
  const t = TOPICS[i];
  return (
    <g className={`lgs-ts lgs-ts-${i}${on ? " is-on" : ""}`}>
      <svg x={LX - 42} y={LY - 86} width="84" height="84" viewBox="0 0 24 24" className="lgs-ts-glyph" overflow="visible">
        <Glyph name={t.glyph} className="" />
      </svg>
      <text x={LX} y={LY + 28} className="lgs-ts-title">{t.title}</text>
      <g className="lgs-ts-motion" transform={`translate(${LX} ${LY + 66}) scale(1.25)`}>
        {i === 0 && /* Data: rows of data become a chart as they are explored. */
          [0, 1, 2, 3, 4].map((k) => <rect key={k} x={-46 + k * 20} y={-24} width="12" height="30" rx="2.5" className="lgs-m-bar" style={css({ "--k": k, "--h": [0.45, 0.8, 0.6, 1, 0.7][k] })} />)}
        {i === 1 && /* Machine learning: a training curve falls as the model learns. */
          <><path d="M-54 8H54M-54 8V-18" className="lgs-m-axis" /><path d="M-50 -16C-30 -12 -24 2 0 3S34 5 50 5" className="lgs-m-curve" pathLength={1} /></>}
        {i === 2 && /* AI & GenAI: a question, then an answer written line by line. */
          <><rect x={-56} y={-18} width="58" height="11" rx="5.5" className="lgs-m-ask" /><rect x={-18} y={-2} width="74" height="7" rx="3.5" className="lgs-m-line" style={css({ "--k": 0 })} /><rect x={-18} y={9} width="52" height="7" rx="3.5" className="lgs-m-line" style={css({ "--k": 1 })} /></>}
        {i === 3 && /* Agents: the agent calls three tools in turn. */
          <><path d="M-40 -4H40" className="lgs-m-axis" />{[-40, 0, 40].map((x, k) => <rect key={k} x={x - 11} y={-15} width="22" height="22" rx="6" className="lgs-m-tool" style={css({ "--k": k })} />)}<circle cx={0} cy={-4} r="3.5" className="lgs-m-dot lgs-m-hop" /></>}
        {i === 4 && /* Responsible AI: three checks pass, one after another. */
          [-36, 0, 36].map((x, k) => <g key={k} style={css({ "--k": k })} className="lgs-m-check"><circle cx={x} cy={-4} r="10" /><path d={`M${x - 4.5} -4l3 3 6-6.5`} pathLength={1} /></g>)}
        {i === 5 && /* Cloud & MLOps: deploy, monitor, retrain, round and round. */
          <><path d="M-46 -8H46c9 0 9 16 0 16H-46c-9 0-9-16 0-16z" className="lgs-m-axis" /><circle cx={0} cy={0} r="4" className="lgs-m-dot lgs-m-loop" /></>}
      </g>
    </g>
  );
}

export function LoginScene() {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const art = LOGO_IDS.reduce((s, id) => s.replaceAll(`id="${id}"`, `id="${id}-${uid}"`).replaceAll(`url(#${id})`, `url(#${id}-${uid})`), LOGO_ART);
  const [step, setStep] = useState(-1); // -1 = logo, 0–5 = topic
  const [hot, setHot] = useState(false);
  const [stopped, setStopped] = useState(false);
  const jump = useRef(0);

  useEffect(() => {
    const el = root.current?.closest(".lg") as HTMLElement | null;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = true;
    const off = () => stopped || still || !seen || document.hidden;
    const set = () => el.classList.toggle("is-off", off());
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; set(); });
    io.observe(el);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || (document.activeElement as HTMLElement | null)?.closest("dialog, [role=dialog], [role=menu], nav")) return;
      setStopped(true);
      const note = document.getElementById("lg-motion-note"); if (note) note.textContent = "The picture has stopped.";
    };
    const mo = new MutationObserver(() => setHot(el.hasAttribute("data-hot") || el.hasAttribute("data-busy")));
    mo.observe(el, { attributes: true, attributeFilter: ["data-hot", "data-busy"] });
    const timer = setInterval(() => {
      if (off() || el.hasAttribute("data-hot") || el.hasAttribute("data-busy")) return;
      if (Date.now() - jump.current < STEP_MS) return; // a tile was just chosen: let it show for its full time
      setStep((s) => (s >= TOPICS.length - 1 ? -1 : s + 1));
    }, STEP_MS);
    document.addEventListener("visibilitychange", set);
    document.addEventListener("keydown", onKey);
    set();
    return () => { io.disconnect(); mo.disconnect(); clearInterval(timer); document.removeEventListener("visibilitychange", set); document.removeEventListener("keydown", onKey); };
  }, [stopped]);

  const choose = (i: number) => { jump.current = Date.now(); setStep(i); };
  const show = hot ? -1 : step;

  return (
    <div className="lg-scene" ref={root} aria-hidden="true" data-step={show}>
      <svg viewBox="0 0 820 410" className="lg-svg" focusable="false">
        <defs>
          <radialGradient id={`sun-${uid}`}><stop offset="0" className="lgs-sun-a" /><stop offset=".55" className="lgs-sun-b" /><stop offset="1" className="lgs-sun-c" /></radialGradient>
        </defs>
        <circle cx={LX} cy={LY - 4} r="190" fill={`url(#sun-${uid})`} className="lgs-sun" />

        {TOPICS.map((t, i) => {
          const left = t.x < LX;
          const ex = left ? t.x + TW / 2 : t.x - TW / 2;
          const sx = left ? LX - SW / 2 - 12 : LX + SW / 2 + 12;
          const sy = LY + (t.y - 210) * 0.5;
          const d = `M${ex} ${t.y} C ${(ex + sx) / 2} ${t.y}, ${(ex + sx) / 2} ${sy}, ${sx} ${sy}`;
          const lines = split(t.title);
          return (
            <g key={t.glyph} className={`lgs-topic${show === i ? " is-on" : ""}`} style={css({ "--i": i })}
              onPointerEnter={() => choose(i)} onClick={() => choose(i)}>
              <path d={d} className="lgs-wire" pathLength={100} />
              <path d={d} className="lgs-flow" pathLength={100} />
              <circle cx={ex} cy={t.y} r="4" className="lgs-node" />
              <circle cx={sx} cy={sy} r="4" className="lgs-node" />
              <g className="lgs-tile">
                <rect x={t.x - TW / 2} y={t.y - TH / 2} width={TW} height={TH} rx="14" className="lgs-tile-box" />
                <svg x={t.x - TW / 2 + 14} y={t.y - 13} width="26" height="26" viewBox="0 0 24 24" className="lgs-tile-ic"><Glyph name={t.glyph} className="" /></svg>
                <text className="lgs-tile-t" y={lines.length > 1 ? t.y - 3 : t.y + 6}>
                  {lines.map((l, j) => <tspan key={l} x={t.x - TW / 2 + 50} dy={j ? 18 : 0}>{l}</tspan>)}
                </text>
              </g>
            </g>
          );
        })}

        <g className="lgs-laptop">
          <path d={`M${LX - 150} ${LY + SH / 2 + 14}h300l28 24H${LX - 178}z`} className="lgs-deck" />
          <path d={`M${LX - 32} ${LY + SH / 2 + 26}h64`} className="lgs-deck-line" />
          <g className="lgs-lid">
            <rect x={LX - SW / 2 - 12} y={LY - SH / 2 - 12} width={SW + 24} height={SH + 26} rx="14" className="lgs-frame" />
            <rect x={LX - SW / 2} y={LY - SH / 2} width={SW} height={SH} rx="6" className="lgs-screen" />
            <g className={`lgs-home${show === -1 ? " is-on" : ""}${hot ? " is-hot" : ""}`}>
              {/* Our logo artwork, exactly as in the header (components/logo-art.ts), with its own ids. */}
              <svg x={LX - 80} y={LY - 92} width="160" height="182" viewBox="300 88 654 742" className="lgs-logo">
                <g dangerouslySetInnerHTML={{ __html: art }} />
              </svg>
            </g>
            {TOPICS.map((_, i) => <TopicScreen key={i} i={i} on={show === i} />)}
          </g>
        </g>
      </svg>
      {stopped && <p className="lg-stopped">Movement stopped</p>}
    </div>
  );
}
