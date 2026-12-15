import Image from "next/image";
import { AnimatedLogo } from "./AnimatedLogo";
import type { EventItem } from "@/lib/events";
import { when } from "@/lib/when";

/** 16:9 cover: the event's banner, or a branded charcoal cover with the logo mark and the date. */
export function EventCover({ e, preload = false }: { e: EventItem; preload?: boolean }) {
  const w = when(e.startsAt);
  return (
    <div className="evp-cover">
      {e.image ? (
        <Image src={e.image} alt="" fill sizes="(max-width: 639px) 100vw, 400px" className="evp-cover-img" {...(preload ? { preload: true } : { loading: "lazy" as const })} />
      ) : (
        <div className="evp-cover-brand" aria-hidden="true">
          <AnimatedLogo className="logo-bold logo-on-dark evp-cover-logo" />
          <span><b>{w.dnum} {w.mon}</b>{w.year}</span>
        </div>
      )}
    </div>
  );
}
