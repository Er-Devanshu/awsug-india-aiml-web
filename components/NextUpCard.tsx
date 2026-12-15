import { Caveat } from "next/font/google";
import type { EventItem } from "@/lib/events";
import { when } from "@/lib/when";
import { Icon } from "./Icon";
import { Countdown } from "./Countdown";
import { AddToCalendar } from "./AddToCalendar";
import { NewTab } from "@/components/NewTab";

/* Handwriting for the paper notes, in the style of the group's event posters. */
const hand = Caveat({ subsets: ["latin"], weight: ["600", "700"], display: "swap", variable: "--font-hand" });

const ordinal = (n: number) => n + (n % 100 >= 11 && n % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");

/** "Speaker: Name" (or "Speakers: …") on its own line in the Meetup description, if there is one. */
export function speakerFrom(description: string): string | undefined {
  const m = /^\s*\**\s*speakers?\s*\**\s*[:\-–]\s*\**\s*([^\n*]{2,60})/im.exec(description);
  return m?.[1].trim();
}

/** The title with its key word (before a colon, else the first word) marked for the brush-stroke underline. */
function Title({ text }: { text: string }) {
  const key = text.includes(":") ? text.split(":")[0] : text.split(" ")[0];
  const rest = text.slice(key.length);
  return <h2 className="evp-next-title"><span className="evp-brush">{key}</span>{rest}</h2>;
}

/**
 * The card beside the page title on /events: a paper panel styled like the group's
 * posters (handwritten note, brush underline, taped countdown cards). Shows the next event, or the latest held
 * one ("Latest" + "View on Meetup") when nothing is scheduled.
 * The Meetup link is stretched over the whole card (CSS), so "Add to calendar" can be a button of its own on top.
 */
export function NextUpCard({ e, isNext, speaker }: { e: EventItem; isNext: boolean; speaker?: string }) {
  const w = when(e.startsAt);
  const day = ordinal(Number(w.dnum));
  return (
    <div className={`evp-next ${hand.variable}`}>
      <div className="evp-next-body">
        <div className="evp-next-notes">
          <span className="evp-note">
            {isNext ? "Next up!" : "Latest"}
            <svg className="evp-note-arrow" viewBox="0 0 60 36" aria-hidden="true"><path d="M4 6c14 2 30 8 42 22M46 28l-1-10M46 28l-10-2" /></svg>
          </span>
          {speaker && <span className="evp-speaker"><small>Speaker</small>{speaker}</span>}
        </div>
        <Title text={e.title} />
        <div className="evp-poster-meta">
          <span><Icon name="calendar" className="size-5" /><b>{day} {w.mon}. {w.year}</b></span>
          <i aria-hidden="true" />
          <span><Icon name="clock" className="size-5" /><b>{w.time} IST</b><small>{e.online ? "Online" : e.location.split(",")[0]}</small></span>
        </div>
        {e.summary && <p className="evp-next-text">{e.summary}</p>}
        {isNext && <Countdown startsAt={e.startsAt} endsAt={e.endsAt} />}
        <div className="evp-next-actions">
          <a className="evp-btn evp-btn-hand" href={e.url} target="_blank" rel="noopener">
            <span>{isNext ? "RSVP on Meetup" : "View on Meetup"}<span className="sr-only">: {e.title}</span></span>
            <svg viewBox="0 0 40 20" aria-hidden="true"><path d="M2 11c8-3 18-4 31-1M27 4c3 2 5 4 7 6-3 1-5 3-7 6" /></svg>
          <NewTab /></a>
          {isNext && !e.cancelled && <AddToCalendar e={e} />}
        </div>
      </div>
    </div>
  );
}
