"use client";
import { useRef, useState } from "react";
import type { EventItem } from "@/lib/events";
import { splitEvents } from "@/lib/events";
import { sessionCount } from "@/lib/session-links";
import { Icon } from "@/components/Icon";
import { EventRow } from "./EventRow";
import { useNow } from "./useNow";

type Tab = "upcoming" | "past" | "all";
type Format = "all" | "inperson" | "online";

const TAB_LABEL: Record<Tab, string> = { upcoming: "Upcoming", past: "Past", all: "All" };
const FORMATS = [["all", "All"], ["inperson", "In person"], ["online", "Online"]] as const;

/**
 * The /events "All sessions" list. A heading and the Upcoming / Past / All game tabs (aria-pressed toggle buttons, with
 * counts), a raised toolbar (search, a segmented format control, clear), then the sessions as banner cards with a year
 * marker where the year changes. Held sessions are numbered oldest first ("Session 1"); cancelled ones get no number.
 * "Upcoming" lists every upcoming session, the one featured at the top of the page included;
 * when nothing is coming up, the tabs go. Events re-split in the browser every minute, so one
 * that has just ended moves to Past (with its RSVPs) without waiting for a rebuild. Every event stays in the HTML
 * (hidden when outside the tab or filter), so search engines find the past ones too.
 */
export function EventsBrowser({ feed, past, renderedAt }: { feed: EventItem[]; past: EventItem[]; renderedAt: number }) {
  const now = useNow() ?? renderedAt;
  const split = splitEvents(feed, past, now);
  const later = split.upcoming; // the featured next session included
  const lists: Record<Tab, EventItem[]> = { upcoming: later, past: split.past, all: [...later, ...split.past] };
  const tabs: Tab[] = later.length > 0 ? ["upcoming", "past", "all"] : ["past", "all"];

  const [picked, setPicked] = useState<Tab>(later.length > 0 ? "upcoming" : "past");
  const tab: Tab = tabs.includes(picked) ? picked : "past";
  const [format, setFormat] = useState<Format>("all");
  const [q, setQ] = useState("");

  const upcomingIds = new Set(later.map((e) => e.id));
  const numbers = new Map(split.past.filter((e) => !e.cancelled).reverse().map((e, i) => [e.id, i + 1]));
  const query = q.trim().toLowerCase();
  const shown = lists[tab].filter((e) =>
    (format === "all" || (format === "online") === e.online) &&
    (!query || `${e.title} ${e.summary} ${e.location}`.toLowerCase().includes(query)),
  );
  const shownIds = new Set(shown.map((e) => e.id));
  const filtered = format !== "all" || !!query;
  const search = useRef<HTMLInputElement>(null);
  // The button that was pressed turns off, so the focus moves to the search box
  const clear = () => { setFormat("all"); setQ(""); search.current?.focus({ preventScroll: true }); };

  // Rows in display order (the tab's order), every other event after them, hidden
  const ordered = [...shown, ...lists.all.filter((e) => !shownIds.has(e.id))];
  let year = "";

  return (
    <>
      <div className="evx-head">
        <div>
          <h2 id="evx-browse-title" className="evx-h2">All sessions</h2>
          <p className="evx-intro">Every session so far, and the ones coming up.{split.past.length > 0 && <> Past: <b className="evx-intro-n">{sessionCount(split.past)}</b>.</>}</p>
        </div>
        {later.length > 0 && <div className="evx-tabs" role="group" aria-label="Which sessions to show">
          {tabs.map((t) => (
            <button key={t} type="button" aria-pressed={tab === t} className="evx-tab" onClick={() => setPicked(t)}>
              <span>{TAB_LABEL[t]}</span><span className="evx-tab-n"><span className="sr-only">, </span>{lists[t].length}</span>
            </button>
          ))}
        </div>}
      </div>

      <div className="evx-bar" role="search" aria-label="Filter sessions">
        <label className="evx-search">
          <span className="sr-only">Search sessions</span>
          <Icon name="search" className="evx-search-ic" />
          <input ref={search} type="search" className="ui-input" placeholder="Search by title or place" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <fieldset className="evx-formats">
          <legend>Format</legend>
          <span className="evx-seg">
            {FORMATS.map(([v, l]) => (
              <label key={v} className="evx-opt">
                <input type="radio" name="evx-format" className="evx-opt-in" checked={format === v} onChange={() => setFormat(v)} />
                {v !== "all" && <Icon name={v === "online" ? "laptop" : "pin"} className="evx-opt-ic size-[15px]" />}{l}
              </label>
            ))}
          </span>
        </fieldset>
        <button type="button" className="evx-clear" onClick={clear} disabled={!filtered}><Icon name="reset" className="size-4" />Clear</button>
      </div>
      <p role="status" className="evx-shown"><b className="mono">{shown.length}</b> {shown.length === 1 ? "session" : "sessions"} shown · all times IST</p>

      {shown.length === 0 && (
        <div className="evx-empty">
          <p className="evx-empty-title">{filtered ? "No sessions match." : "No sessions here yet."}</p>
          {filtered && <button type="button" className="evv-cal evv-cal--sm" onClick={clear}><Icon name="reset" className="size-4" />Clear the search and format</button>}
        </div>
      )}
      <ul className="evx-list" hidden={shown.length === 0}>
        {ordered.map((e) => {
          const isShown = shownIds.has(e.id);
          const y = e.startsAt.slice(0, 4);
          const marker = isShown && y !== year ? y : null;
          if (isShown) year = y;
          return [
            marker && <li key={`y${marker}${e.id}`} className="evx-year" aria-hidden="true">{marker}</li>,
            <EventRow key={e.id} e={e} upcoming={upcomingIds.has(e.id)} hidden={!isShown} number={numbers.get(e.id)} />,
          ];
        })}
      </ul>
    </>
  );
}
