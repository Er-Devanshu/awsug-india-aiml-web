import type { ArtMap } from "@/lib/results-art";

/* Fallbacks for pictures made earlier for this page, used while the new ones are missing. */
const FALLBACK: Record<string, { l: string; d: string }> = {
  "medal-1": { l: "/images/streaks/medal-1-light.webp", d: "/images/streaks/medal-1-dark.webp" },
  "medal-2": { l: "/images/streaks/medal-2-light.webp", d: "/images/streaks/medal-2-dark.webp" },
  "medal-3": { l: "/images/streaks/medal-3-light.webp", d: "/images/streaks/medal-3-dark.webp" },
};

/**
 * One object picture on /rewards from public/images/results/ (lib/results-art.ts says which exist). Decorative
 * (alt ""), sized by its wrapper (class rw-art plus the caller's class) so there is no layout shift. The dark
 * variant, if there is one, cross-fades in with the theme. Missing picture → a quiet placeholder box.
 * `eager` for the hero; everything else lazy-loads.
 */
export function Art({ name, art, className = "", eager = false }: { name: string; art: ArtMap; className?: string; eager?: boolean }) {
  const a = art[name] ?? { l: false, d: false };
  const fb = FALLBACK[name];
  const light = a.l ? `/images/results/${name}.webp` : fb?.l;
  const dark = a.d ? `/images/results/${name}-dark.webp` : null;
  const load = eager ? "eager" : "lazy";
  if (!light) return <span className={`rw-art rw-ph ${className}`} aria-hidden="true"><span>{name}</span></span>;
  return (
    <span className={`rw-art${dark ? " has-d" : ""} ${className}`} aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="rw-img-l" src={light} alt="" loading={load} decoding="async" fetchPriority={eager ? "high" : undefined} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {dark && <img className="rw-img-d" src={dark} alt="" loading="lazy" decoding="async" />}
    </span>
  );
}
