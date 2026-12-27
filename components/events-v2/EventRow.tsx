import type { EventItem } from "@/lib/events";
import { whereLabel, when3 as when } from "@/lib/events-v2";
import { Icon } from "@/components/Icon";
import { NewTab } from "@/components/NewTab";
import { EventCover } from "./EventCover";
import { AddToCalendar } from "./AddToCalendar";
import { PhaseSwitch } from "./PhaseSwitch";

/**
 * One card of the /events "All sessions" list: the Meetup banner (lib/event-images.ts)
 * with a state stamp ("Cancelled", or "Coming up" / "Happening now"; held sessions get a "Held" chip instead, so no
 * stamp covers the speakers' faces),
 * then a date tile beside the title (in the card body, clear of the banner) (its link to Meetup covers the whole card; the "opens in a new tab" note is in the link, outside the
 * heading), when, and chips for the place, the RSVP count (held sessions only; upcoming ones show no "going" figure) and the number of a held
 * session (oldest held = "Session 1"). Upcoming cards add "Add to calendar". Cancelled sessions
 * stay listed, greyed and struck through, with no count and no number.
 */
export function EventRow({ e, upcoming, hidden, number }: { e: EventItem; upcoming: boolean; hidden: boolean; number?: number }) {
  const w = when(e.startsAt);
  const end = e.endsAt && when(e.endsAt).time;
  const count = e.cancelled ? undefined : e.attendees;
  const state = e.cancelled ? "off" : upcoming ? "soon" : "done";
  return (
    <li hidden={hidden} className={`evc evc--${state}`}>
      <div className="evc-media">
        <EventCover e={e} sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 1279px) 46vw, (max-width: 1799px) 30vw, 640px" />
        {state === "off" && <span className="evc-stamp"><Icon name="close" className="size-[14px]" />Cancelled</span>}
        {state === "soon" && <PhaseSwitch e={e} soon={<span className="evc-stamp">Coming up</span>} live={<span className="evc-stamp evx-live">Happening now</span>} />}
      </div>
      <div className="evc-body">
        <div className="evc-head">
          <p className="evc-date" aria-hidden="true"><b>{w.dnum}</b><span>{w.mon}</span></p>
          <a href={e.url} target="_blank" rel="noopener" className="evc-link">
            <h3 className="evc-title">{e.title}</h3>
            <NewTab />
          </a>
        </div>
        <p className="evc-when"><time dateTime={e.startsAt}>{w.wd}, {w.dnum} {w.mon} {w.year}</time>, {w.time}{end ? `–${end}` : ""} IST</p>
        <ul className="evc-chips">
          {state === "done" && <li className="evc-held"><Icon name="check" className="size-[15px]" />Held</li>}
          <li className="evc-where"><Icon name={e.online ? "laptop" : "pin"} className="size-[15px]" />{whereLabel(e)}</li>
          {!upcoming && typeof count === "number" && count > 0 && <li><Icon name="users" className="size-[15px]" /><b className="mono">{count.toLocaleString("en-IN")}</b> RSVPs</li>}
          {number !== undefined && <li className="evc-lv"><Icon name="flag" className="size-[15px]" />Session {number}</li>}
        </ul>
        {upcoming && !e.cancelled && <div className="evc-cal"><PhaseSwitch e={e} soon={<AddToCalendar e={e} />} /></div>}
      </div>
    </li>
  );
}
