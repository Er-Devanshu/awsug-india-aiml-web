/* One marker shape per source, used by the points chart, its key and the source bars, so the shape (not only the
   colour) says what earned the points: quiz = circle, challenge = square, blog post = triangle. No hooks. */

/** An SVG path for the marker of `source`, centred on (x, y), about 2r across. */
export function markerPath(source: string, x: number, y: number, r: number): string {
  if (source === "challenge") return `M${x - r * 0.85},${y - r * 0.85}h${r * 1.7}v${r * 1.7}h${-r * 1.7}Z`;
  if (source === "blog") return `M${x},${y - r * 1.05}L${x + r},${y + r * 0.8}L${x - r},${y + r * 0.8}Z`;
  return `M${x - r},${y}a${r},${r} 0 1,0 ${r * 2},0a${r},${r} 0 1,0 ${-r * 2},0`;
}

/** A small inline marker for text (keys and bar labels). Decorative: the label next to it carries the meaning. */
export function Marker({ source, hollow = false }: { source: string; hollow?: boolean }) {
  return (
    <svg className={`mdx-mark mdx-${source}${hollow ? " is-hollow" : ""}`} viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      <path d={markerPath(source, 8, 8, 5.5)} />
    </svg>
  );
}
