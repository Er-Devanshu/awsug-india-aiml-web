"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { EventItem } from "@/lib/events";
import { splitEvents } from "@/lib/events";
import { when } from "@/lib/when";
import { site } from "@/lib/site";
import { Icon } from "./Icon";
import { EventCover } from "./EventCover";
import { AddToCalendar } from "./AddToCalendar";
import { NewTab } from "@/components/NewTab";

type Tab = "upcoming" | "past" | "all";
type Format = "all" | "inperson" | "online";

/**
 * The /events browser: pill tabs (Upcoming / Past / All) and search above a 3-column card grid,
 * with a sticky "Filter Events" panel (format only) on the right. The panel comes first in the page, so on phones,
 * where it sits above the list, the keyboard reaches it in the order it is seen.
 * Events re-split in the browser, so one that has just ended moves to Past without waiting for a rebuild.
 */
export function EventsBrowser({ feed, past, renderedAt, failed }: { feed: EventItem[]; past: EventItem[]; renderedAt: number; failed: boolean }) {
  const [now, setNow] = useState(renderedAt);
  useEffect(() => setNow(Date.now()), []);
  const split = useMemo(() => splitEvents(feed, past, now), [feed, past, now]);

  const [tab, setTab] = useState<Tab>(split.upcoming.length || failed ? "upcoming" : "past");
  const [format, setFormat] = useState<Format>("all");
  const [q, setQ] = useState("");

  const lists: Record<Tab, EventItem[]> = { upcoming: split.upcoming, past: split.past, all: [...split.upcoming, ...split.past] };
  const upcomingIds = new Set(split.upcoming.map((e) => e.id));
  const shown = lists[tab].filter((e) =>
    (format === "all" || (format === "online") === e.online) &&
    (!q.trim() || `${e.title} ${e.summary} ${e.location}`.toLowerCase().includes(q.trim().toLowerCase())),
  );
  const filtered = format !== "all" || !!q.trim();
  const allFormats = useRef<HTMLInputElement>(null);
  // The button that was pressed goes away or turns off, so the focus moves to "All formats"
  const clear = () => { setFormat("all"); setQ(""); allFormats.current?.focus({ preventScroll: true }); };

  return (
    <div className="evp-layout">
      <aside className="evp-filter" aria-label="Filter events">
        <h2 className="evp-filter-title"><Icon name="filter" className="size-5" />Filter Events</h2>
        <fieldset>
          <legend>Format</legend>
          {([["all", "All formats"], ["inperson", "In-person"], ["online", "Online"]] as const).map(([v, l]) => (
            <label key={v} className="evp-check">
              <input ref={v === "all" ? allFormats : undefined} type="checkbox" checked={format === v} onChange={() => setFormat(format === v && v !== "all" ? "all" : v)} />
              <span aria-hidden="true" />{l}
            </label>
          ))}
        </fieldset>
        <button className="evp-clear" onClick={clear} disabled={!filtered}><Icon name="reset" className="size-4" />Clear filters</button>
      </aside>
      <div className="evp-col">
        <div className="evp-controls">
          <div className="evp-pills" role="group" aria-label="Which events to show">
            {([["upcoming", "Upcoming Events"], ["past", "Past Events"], ["all", "All Events"]] as const).map(([t, l]) => (
              <button key={t} data-tab={t} aria-pressed={tab === t} className="evp-pill" onClick={() => setTab(t)}>
                {l}{t !== "all" && ` (${lists[t].length})`}
              </button>
            ))}
          </div>
          <label className="evp-search">
            <Icon name="search" className="size-[18px]" />
            <span className="sr-only">Search events</span>
            <input type="search" placeholder="Search events..." value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        </div>

        <p role="status" className="sr-only">{shown.length} {shown.length === 1 ? "event" : "events"} shown</p>
        <div key={`${tab}${format}`}>
          {shown.length === 0 && (
            <div className="evp-empty">
              <span className="evp-empty-ic"><Icon name="calendar" className="size-7" /></span>
              <div>
                <h3>{filtered ? "No events match these filters" : tab === "upcoming" ? (failed ? "We couldn't load upcoming events just now" : "Next session coming soon") : "No past events yet"}</h3>
                <p>{filtered ? "Try another format or clear the search." : "Follow us on Meetup to hear about new sessions first."}</p>
              </div>
              {filtered ? (
                <button className="evp-btn evp-btn-ghost" onClick={clear}>Clear filters</button>
              ) : (
                <a className="evp-btn" href={site.meetupUrl} target="_blank" rel="noopener">See all events on Meetup <Icon name="arrow" className="arrow size-4" /><NewTab /></a>
              )}
            </div>
          )}
          {/* Every event is in the page, so search engines also find the past ones; those outside the tab or filter are hidden. */}
          <ul className="evp-grid" hidden={shown.length === 0}>
            {lists.all.map((e) => <EventCard key={e.id} e={e} upcoming={upcomingIds.has(e.id)} i={shown.indexOf(e)} />)}
          </ul>
        </div>
      </div>

    </div>
  );
}

/** One card: banner with date badge, format line, title, date / time / place rows, "View on Meetup", and "Add to calendar" while upcoming. `i` is its place among the shown cards, -1 when hidden. */
function EventCard({ e, upcoming, i }: { e: EventItem; upcoming: boolean; i: number }) {
  const w = when(e.startsAt);
  const end = e.endsAt && when(e.endsAt).time;
  const place = e.online ? "Online" : e.location.split(",").slice(0, 2).join(",");
  return (
    <li hidden={i < 0} className={`evp-card${e.cancelled ? " evp-cancelled" : ""}`} style={{ "--i": i } as React.CSSProperties}>
      <div className="evp-card-media">
        <EventCover e={e} preload={i >= 0 && i < 2} />
        <span className="evp-badge-date" aria-hidden="true"><small>{w.MON}</small><b>{w.day}</b><em>{w.wd}</em></span>
        {e.cancelled ? <span className="evp-status evp-status-cancel">Cancelled</span> : upcoming && <span className="evp-status">Upcoming</span>}
      </div>
      <div className="evp-card-body">
        <span className="evp-fmt"><Icon name={e.online ? "laptop" : "pin"} className="size-4" />{e.online ? "Online" : "In-person"}</span>
        <h3 title={e.title}>{e.title}</h3>
        <ul className="evp-rows">
          <li><Icon name="calendar" className="size-4" />{w.wd}, {w.dnum} {w.mon} {w.year}</li>
          <li><Icon name="clock" className="size-4" />{w.time}{end ? ` – ${end}` : ""} IST</li>
          <li><Icon name={e.online ? "laptop" : "pin"} className="size-4" />{place}</li>
          {!upcoming && !e.cancelled && e.attendees ? <li><Icon name="users" className="size-4" />{e.attendees} RSVPs</li> : null}
        </ul>
        <a className="evp-cta" href={e.url} target="_blank" rel="noopener">View on Meetup<span className="sr-only">: {e.title}</span> <Icon name="arrow" className="arrow size-4" /><NewTab /></a>
        {upcoming && !e.cancelled && <AddToCalendar e={e} />}
      </div>
    </li>
  );
}
