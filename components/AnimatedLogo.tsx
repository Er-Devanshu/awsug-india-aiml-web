import { LOGO_ART } from "./logo-art";

/** Full logo with the draw-in animation. Animation classes live in globals.css under .logo-anim. */
export function AnimatedLogo({ className = "", mark = false }: { className?: string; mark?: boolean }) {
  return (
    <svg viewBox={mark ? "300 88 654 742" : "0 0 1254 1254"} className={`logo-anim ${className}`} aria-hidden="true" focusable="false">
      <g dangerouslySetInnerHTML={{ __html: LOGO_ART }} />
    </svg>
  );
}

/** Static logo mark only (cropped to the hexagon), used in the header. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="300 88 654 742" className={className} aria-hidden="true" focusable="false"
      dangerouslySetInnerHTML={{ __html: LOGO_ART }} />
  );
}
