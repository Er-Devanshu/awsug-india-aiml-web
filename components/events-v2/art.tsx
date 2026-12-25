import type { CSSProperties, SVGProps } from "react";
import { cx } from "./cx";

/*
 * The two illustrations the Events page uses, from the redesigned site's art kit. Theme tokens only (set on .evx2 in
 * app/styles/events-v2.css): "energy" = --accent-2 (shapes only), "ink" = --accent (text-safe), paper = --surface.
 */
const ENERGY = "var(--accent-2)";
const INK = "var(--accent)";
const PAPER = "var(--surface)";
const fill = (v: string): CSSProperties => ({ fill: v });
const stroke = (v: string): CSSProperties => ({ stroke: v, fill: "none" });

/** A broad diagonal swash behind a headline (a mask painted in currentColor, class .g-swash). Size it with CSS. */
export function BrushSwash({ className, style }: { className?: string; style?: CSSProperties }) {
  return <span className={cx("g-swash", className)} style={{ color: ENERGY, ...style }} aria-hidden="true" />;
}

/**
 * "Next session" ticket emblem: an energy-colour ticket with side notches, a perforated stub and a flag on the stub.
 * viewBox 220×120. Decorative: the title and the call to action stay in HTML beside it.
 */
export function QuestTicket({ style, ...rest }: Omit<SVGProps<SVGSVGElement>, "children" | "color">) {
  return (
    <svg viewBox="0 0 220 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" {...rest} style={{ color: ENERGY, ...style }}>
      {/* ticket body with half-round notches at the perforation */}
      <path fill="currentColor" d="M14 8h136a10 10 0 0 0 20 0h36a8 8 0 0 1 8 8v88a8 8 0 0 1-8 8h-36a10 10 0 0 0-20 0H14a8 8 0 0 1-8-8V16a8 8 0 0 1 8-8z" />
      <path fill="#fff" opacity=".2" d="M14 8h136a10 10 0 0 0 20 0h36a8 8 0 0 1 8 8v14H6V16a8 8 0 0 1 8-8z" />
      <path fill="#000" opacity=".12" d="M6 96h208v8a8 8 0 0 1-8 8h-36a10 10 0 0 0-20 0H14a8 8 0 0 1-8-8z" />
      {/* perforation */}
      <path style={stroke(PAPER)} strokeWidth="3" strokeLinecap="round" strokeDasharray="0.1 9" d="M160 24v72" />
      {/* inner paper panel */}
      <rect x="20" y="22" width="124" height="76" rx="6" style={fill(PAPER)} opacity=".96" />
      {/* map path with waypoints on the panel */}
      <g style={stroke(INK)} strokeLinecap="round" strokeLinejoin="round">
        <path strokeWidth="2.5" strokeDasharray="0.1 7" d="M34 82c14-2 18-22 34-24s20 14 36 10 14-24 26-30" />
        <circle cx="34" cy="82" r="4" style={fill(INK)} />
        <circle cx="68" cy="58" r="4" style={fill(INK)} />
      </g>
      <path style={fill(ENERGY)} d="M130 30 126 40l-8 2 6 6-1 8 7-4 7 4-1-8 6-6-8-2z" />
      {/* flag on the stub */}
      <g style={stroke(PAPER)} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M180 88V34" />
        <path style={fill(PAPER)} d="M180 36h22l-6 9 6 9h-22z" />
      </g>
    </svg>
  );
}
