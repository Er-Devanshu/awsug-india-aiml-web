/* Small line icons for the showcase (24 × 24, stroke = currentColor). All decorative: the text next to them says the same. */
import type { LeaderScene } from "@/lib/site";

const P = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function Ico({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...P}>
      {PATHS[name]}
    </svg>
  );
}

export type IconName = "code" | "calendar" | "megaphone" | "gamepad" | "video" | "terminal" | "brush" | "compass" | "cube" | "relay" | "people" | "arrow" | "plus";

const PATHS: Record<IconName, React.ReactNode> = {
  code: <><path d="m8 7-5 5 5 5" /><path d="m16 7 5 5-5 5" /><path d="m13.5 4-3 16" /></>,
  calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /><path d="M8 14h2M14 14h2M8 17h2" /></>,
  megaphone: <><path d="M4 10v4a1 1 0 0 0 1 1h2l8 4V5L7 9H5a1 1 0 0 0-1 1Z" /><path d="M18.5 9a4 4 0 0 1 0 6" /><path d="m8 15 1.2 4.2" /></>,
  gamepad: <><path d="M7 8h10a4 4 0 0 1 3.9 4.9l-.8 3.5a2.2 2.2 0 0 1-3.8 1L14.5 15h-5l-1.8 2.4a2.2 2.2 0 0 1-3.8-1l-.8-3.5A4 4 0 0 1 7 8Z" /><path d="M8 11v3M6.5 12.5h3" /><path d="M15.5 12h.01M17.5 13.5h.01" /></>,
  video: <><rect x="3" y="6.5" width="12.5" height="11" rx="2.5" /><path d="m15.5 10.5 5.5-3v9l-5.5-3" /></>,
  terminal: <><rect x="3" y="4.5" width="18" height="15" rx="2.5" /><path d="m7 10 3 2.5L7 15" /><path d="M12.5 15h4.5" /></>,
  brush: <><path d="M19.5 3.5c-3 1.5-7.5 6-9.5 9l2 2c3-2 7.5-6.5 9-9.5a1.1 1.1 0 0 0-1.5-1.5Z" /><path d="M10 12.5c-2.5 0-4 1.6-4 3.8 0 1.4-.7 2.4-2 3.2 3.6.8 8-.5 8-4.5" /></>,
  compass: <><circle cx="12" cy="12" r="8.5" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>,
  cube: <><path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z" /><path d="M4 7.5 12 12l8-4.5M12 12v9" /></>,
  relay: <><circle cx="6" cy="17" r="2.5" /><circle cx="18" cy="7" r="2.5" /><path d="M8.2 15.6C11 13.8 9 9.5 15.6 8.2" /><path d="m13.5 6.5 2.1 1.7-1.6 2.2" /></>,
  people: <><circle cx="9" cy="9" r="3" /><path d="M3.5 19c.6-3 2.8-5 5.5-5s4.9 2 5.5 5" /><circle cx="16.5" cy="8" r="2.5" /><path d="M15.5 13.2c2.6-.4 4.6 1.3 5 4.3" /></>,
  arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  plus: <><path d="M12 6v12M6 12h12" /></>,
};

/** The role pill's icon, one per person (by their scene in lib/site.ts). */
export const roleIcon: Record<LeaderScene, IconName> = {
  tech: "code", plan: "calendar", backstage: "megaphone", games: "gamepad", virtual: "video", cloud: "terminal", design: "brush",
};
