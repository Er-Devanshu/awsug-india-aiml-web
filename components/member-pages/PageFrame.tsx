/* Member pages: the page body inside the member shell (the shell, from the dashboard layout or the preview's
   ShellFrame, draws the sidebar). One h1 per page, an optional short intro, then the content. */
import type { ReactNode } from "react";

export function PageFrame({ title, intro, banner, children }: { title: string; intro?: ReactNode; banner?: ReactNode; children: ReactNode }) {
  return (
    <div className="md mp">
      <div className="wrap md-wrap mp-wrap">
        {banner}
        <header className="mp-head">
          <h1 className="mp-title">{title}</h1>
          {intro && <p className="mp-intro">{intro}</p>}
        </header>
        {children}
      </div>
    </div>
  );
}

/** Pointy-top hexagon points, radius r at (cx, cy). */
export const hexPoints = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90);
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

/** Small decorative hexagon for empty states. */
export function EmptyHex() {
  return (
    <svg className="mp-empty-hex" viewBox="0 0 28 32" width="28" height="32" aria-hidden="true" focusable="false">
      <polygon points={hexPoints(14, 16, 13)} />
    </svg>
  );
}
