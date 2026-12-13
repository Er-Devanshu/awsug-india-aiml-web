import { useId } from "react";
import { LOGO_ART } from "./logo-art";

const IDS = ["hexgrad", "glow", "hexclip", "cm"];

/**
 * Full logo with the draw-in animation. Animation classes live in app/styles/logo.css under .logo-anim.
 * Each copy gets its own gradient, clip and mask IDs, so a page with several logos (header, hero note,
 * "on dark" copies) never paints one copy with another copy's colours.
 */
export function AnimatedLogo({ className = "", mark = false }: { className?: string; mark?: boolean }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const art = IDS.reduce((s, id) => s.replaceAll(`id="${id}"`, `id="${id}-${uid}"`).replaceAll(`url(#${id})`, `url(#${id}-${uid})`), LOGO_ART);
  return (
    <svg viewBox={mark ? "300 88 654 742" : "0 0 1254 1254"} className={`logo-anim ${className}`} aria-hidden="true" focusable="false">
      <g dangerouslySetInnerHTML={{ __html: art }} />
    </svg>
  );
}
