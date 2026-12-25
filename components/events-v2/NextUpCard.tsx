import type { EventItem } from "@/lib/events";
import { placeName, when3 as when } from "@/lib/events-v2";
import { Countdown } from "./Countdown";
import { AddToCalendar } from "./AddToCalendar";
import { EventCover } from "./EventCover";
import { Icon } from "@/components/Icon";
import { PhaseSwitch } from "./PhaseSwitch";
import { hand } from "./fonts";
import { Button } from "./Button";

/** "Speaker: Name" (or "Speakers: …") on its own line in the Meetup description, if there is one. */
export function speakerFrom(description: string): string | undefined {
  const m = /^\s*\**\s*speakers?\s*\**\s*[:\-–]\s*\**\s*([^\n*]{2,60})/im.exec(description);
  return m?.[1].trim();
}

/**
 * The next session on /events as a ticket: the Meetup banner large on the left (laid
 * out at most 720 CSS px wide) with a taped handwritten note ("Next up!", "On now!"), a perforated tear line, then the
 * title, the facts as icon chips (when, where, speaker; the date appears once, in "when"), the summary, a
 * "Starts" panel with the live countdown and the actions. While the session runs the note, the countdown and the actions change (no "Add to
 * calendar"). On phones the banner is hidden
 * (the title, date, countdown and RSVP fit the first screen; events.css), so it loads lazily: never fetched there.
 */
export function NextUpCard({ e, speaker }: { e: EventItem; speaker?: string }) {
  const w = when(e.startsAt);
  const end = e.endsAt && when(e.endsAt).time;
  const tid = `evq-${e.id}`;
  return (
    <article className="evq" aria-labelledby={tid}>
      <div className="evq-media">
        <EventCover e={e} sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1199px) 720px, (max-width: 1599px) 52vw, 720px" />
        <span className={`evq-note ${hand.className}`} aria-hidden="true">
          <PhaseSwitch e={e} soon="Next up!" live="On now!" />
        </span>
      </div>
      <div className="evq-body">
        <h2 id={tid} className="evq-title">{e.title}</h2>
        <dl className="evq-facts">
          <div><dt><Icon name="calendar" className="size-4" /><span className="sr-only">When</span></dt><dd><time dateTime={e.startsAt}>{w.wd}, {w.dnum} {w.mon} {w.year}</time>, {w.time}{end ? `–${end}` : ""} IST</dd></div>
          <div><dt><Icon name={e.online ? "laptop" : "pin"} className="size-4" /><span className="sr-only">Where</span></dt><dd>{placeName(e)}</dd></div>
          {speaker && <div><dt><Icon name="mic" className="size-4" /><span className="sr-only">Speaker</span></dt><dd>{speaker}</dd></div>}
        </dl>
        {e.summary && e.summary !== e.title && <p className="evq-sum">{e.summary}</p>}
        <div className="evq-timer">
          <span className="evq-timer-ic" aria-hidden="true"><Icon name="clock" className="size-[22px]" /></span>
          <p><PhaseSwitch e={e} soon={<><span className="evq-timer-label">Starts</span>{" "}</>} /><Countdown startsAt={e.startsAt} endsAt={e.endsAt} /></p>
        </div>
        <div className="evq-actions">
          <PhaseSwitch
            e={e}
            soon={<>
              <Button href={e.url} size="lg" arrow>RSVP on Meetup<span className="sr-only">: {e.title}</span></Button>
              {!e.cancelled && <AddToCalendar e={e} size="lg" />}
            </>}
            live={<Button href={e.url} size="lg" arrow>Open on Meetup<span className="sr-only">: {e.title}</span></Button>}
          />
        </div>
      </div>
    </article>
  );
}
