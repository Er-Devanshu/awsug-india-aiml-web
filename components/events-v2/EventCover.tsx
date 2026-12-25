import Image from "next/image";
import { AnimatedLogo } from "@/components/AnimatedLogo";
import type { EventItem } from "@/lib/events";
import { when3 as when } from "@/lib/events-v2";

/**
 * 16:9 cover: the event's own Meetup banner (lib/event-images.ts: a local copy or the event page's preview image), or a branded cover
 * with the logo mark and the date. Keep `sizes` close to the laid-out width.
 * `eager` (or the older `preload`) is only for the page's LCP image: preloaded, high priority.
 * `soon` loads without lazy-loading but at normal priority (an image near the top that is not the LCP). Default: lazy.
 */
export function EventCover({ e, eager = false, preload, soon = false, sizes = "(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 420px" }: {
  e: Pick<EventItem, "image" | "startsAt">;
  eager?: boolean;
  /** Older name for `eager`. */
  preload?: boolean;
  soon?: boolean;
  sizes?: string;
}) {
  const w = when(e.startsAt);
  const first = eager || preload;
  const load = first ? { preload: true, fetchPriority: "high" as const } : { loading: soon ? ("eager" as const) : ("lazy" as const) };
  return (
    <div className="evv-cover">
      {e.image ? (
        <Image src={e.image} alt="" fill sizes={sizes} className="evv-cover-img" {...load} />
      ) : (
        <div className="evv-cover-brand" aria-hidden="true">
          <AnimatedLogo className="logo-bold logo-on-dark evv-cover-logo" />
          <span><b>{w.dnum} {w.mon}</b>{w.year}</span>
        </div>
      )}
    </div>
  );
}
