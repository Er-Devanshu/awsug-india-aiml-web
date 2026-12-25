import type { CSSProperties, ReactNode, SVGProps } from "react";

/* Hexagon badge for the services map (ported from the retired v2 redesign).
   Colours are the map's own tokens (set on .sk-sec in app/styles/services-map.css), so nothing reads the rest of
   the site's variables: "energy" = --sk-e (orange / violet, shapes only), "ink" = --sk-accent, paper = --sk-surface. */
export type MapArea = "data" | "ml" | "genai" | "agents" | "responsible" | "mlops";
type Tone = "energy" | "text";
const TONE: Record<Tone | "ink", string> = { energy: "var(--sk-e)", ink: "var(--sk-accent)", text: "var(--sk-text)" };
const PAPER = "var(--sk-surface)";
const fill = (v: string): CSSProperties => ({ fill: v });
const stroke = (v: string): CSSProperties => ({ stroke: v, fill: "none" });

/** Glyphs drawn in a 48×48 box centred on 0,0 (stroke only, round joins). Original drawings, not AWS icons. */
const GLYPH: Record<MapArea, ReactNode> = {
  // Database cylinder with a rising bar chart beside it
  data: (
    <>
      <ellipse cx="-6" cy="-12" rx="12" ry="5" />
      <path d="M-18-12v22c0 3 5 5 12 5s12-2 12-5v-22M-18-1c0 3 5 5 12 5s12-2 12-5" />
      <path d="M12 16V6M18 16V-2M24 16V-10" />
    </>
  ),
  // Three-layer neural network
  ml: (
    <>
      <path d="M-18-12 0-16M-18-12 0 0M-18 12 0 0M-18 12 0 16M0-16 18 0M0 0 18 0M0 16 18 0M-18-12 0 16M-18 12 0-16" opacity=".55" />
      <circle cx="-18" cy="-12" r="4" /><circle cx="-18" cy="12" r="4" />
      <circle cx="0" cy="-16" r="4" /><circle cx="0" cy="0" r="4" /><circle cx="0" cy="16" r="4" />
      <circle cx="18" cy="0" r="5" />
    </>
  ),
  // Four-point spark with a small companion spark
  genai: (
    <>
      <path d="M-4-20c2 10 6 14 16 16-10 2-14 6-16 16-2-10-6-14-16-16 10-2 14-6 16-16z" />
      <path d="M16 8c1 4 3 6 7 7-4 1-6 3-7 7-1-4-3-6-7-7 4-1 6-3 7-7z" />
    </>
  ),
  // A core node with a loop of arrows round it (acts, observes, repeats)
  agents: (
    <>
      <path d="M-15-9a18 18 0 0 1 28-6M17 6a18 18 0 0 1-26 13M-17 9a18 18 0 0 1-1-12" />
      <path d="M8-19l5 4-5 4M-5 23l-5-4 5-4M-22-8l4-4 3 5" />
      <rect x="-6" y="-6" width="12" height="12" rx="3" />
    </>
  ),
  // Shield with a tick
  responsible: (
    <>
      <path d="M0-20 16-14v10c0 12-7 20-16 24-9-4-16-12-16-24v-10z" />
      <path d="M-7 0l5 5 9-10" />
    </>
  ),
  // Cloud with a continuous-delivery loop inside
  mlops: (
    <>
      <path d="M-14 14h28a10 10 0 0 0 1-20 14 14 0 0 0-27-3 9 9 0 0 0-2 23z" />
      <path d="M-6 4a4 4 0 1 1 6-5l2 3a4 4 0 1 0 6-5" />
    </>
  ),
};

/**
 * Hexagon emblem for one area: bevelled hexagon in the energy colour (or the text colour for the two side areas),
 * paper centre, accent glyph. viewBox 120×132. Decorative (aria-hidden): the area's name is always in visible text.
 */
export function HexBadge({ area, tone = "energy", className }: { area: MapArea; tone?: Tone; className?: string }) {
  const props: SVGProps<SVGSVGElement> = { viewBox: "0 0 120 132", xmlns: "http://www.w3.org/2000/svg", "aria-hidden": true, focusable: "false", className, style: { color: TONE[tone] } };
  return (
    <svg {...props}>
      {/* outer hexagon */}
      <path fill="currentColor" d="M60 4 114 35v62L60 128 6 97V35z" />
      {/* bevel: lit upper-left facets, shaded lower-right */}
      <path fill="#fff" opacity=".22" d="M60 4 114 35 60 66 6 35z" />
      <path fill="#000" opacity=".16" d="M114 35v62L60 128V66z" />
      {/* rim */}
      <path fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.5" d="M60 9 109 38v56L60 123 11 94V38z" />
      {/* centre plate */}
      <path style={fill(PAPER)} d="M60 22 99 44.5v43L60 110 21 87.5v-43z" />
      <path fill="none" stroke="currentColor" strokeWidth="2" opacity=".45" d="M60 27 95 47.3v37.4L60 105 25 84.7V47.3z" />
      <g transform="translate(60 66)" style={stroke(TONE.ink)} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {GLYPH[area]}
      </g>
    </svg>
  );
}
