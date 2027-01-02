/**
 * Upcoming events straight from Meetup, through the group's public iCal feed (no API key, no scraping).
 * The feed lists only UPCOMING events; past events are not in it.
 *
 * `parseIcs` is pure and unit-tested (lib/meetup.test.ts). `fetchMeetupEvents` re-reads the feed every 5 minutes
 * (ISR, timings in lib/refresh.ts), so new or changed events show up on their own, with no cron job or database.
 */
import { hasEnded } from "./when.ts";
import { REFRESH, readMeetup } from "./refresh.ts";

const MEETUP_ICAL_URL = "https://www.meetup.com/awsaimlindia/events/ical/";

export type MeetupEvent = {
  id: string;
  title: string;
  startsAt: string; // ISO 8601 in IST, e.g. 2026-12-18T19:00:00+05:30
  endsAt?: string;
  online: boolean;
  location: string; // "Online", the venue as Meetup gives it, or "In person" when Meetup gives no venue yet
  url: string;
  description: string;
};

/** Undo RFC 5545 line folding: a line that starts with a space or tab continues the previous line. */
export function unfold(text: string): string[] {
  return text.replace(/\r\n/g, "\n").replace(/\n[ \t]/g, "").split("\n");
}

/** Text values escape \\, \; \, and newlines as \n. */
function unescapeText(v: string): string {
  return v.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1").trim();
}

/** Offset in minutes of an IANA zone at a given instant, e.g. Asia/Kolkata -> 330. */
function zoneOffset(zone: string, at: Date): number {
  try {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
        .formatToParts(at).map((p) => [p.type, p.value]),
    );
    const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute, +parts.second);
    return Math.round((asUtc - at.getTime()) / 60000);
  } catch {
    return 330; // unknown zone: assume IST, the group's home zone
  }
}

/** Turn an iCal date-time (with TZID, UTC "Z", or floating) into an ISO string shown in IST. */
export function toIst(value: string, tzid?: string): string | undefined {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})?)?(Z)?$/.exec(value.trim());
  if (!m) return undefined;
  const [, y, mo, d, h = "00", mi = "00", s = "00", z] = m;
  const wall = Date.UTC(+y, +mo - 1, +d, +h, +mi, +s);
  let utc = wall;
  if (!z) {
    const zone = tzid || "Asia/Kolkata";
    utc = wall - zoneOffset(zone, new Date(wall)) * 60000;
    utc = wall - zoneOffset(zone, new Date(utc)) * 60000; // second pass settles DST edges
  }
  const ist = new Date(utc + 330 * 60000);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${ist.getUTCFullYear()}-${p(ist.getUTCMonth() + 1)}-${p(ist.getUTCDate())}T${p(ist.getUTCHours())}:${p(ist.getUTCMinutes())}:${p(ist.getUTCSeconds())}+05:30`;
}

/** Event links become hrefs, so only real Meetup pages are accepted (never javascript: or another site). */
export const isMeetupUrl = (url: string): boolean => {
  try { return new URL(url).origin === "https://www.meetup.com"; } catch { return false; }
};

/** Parse VEVENTs from an iCal feed. Events without a title, start or Meetup link are skipped. Sorted soonest first. */
export function parseIcs(text: string): MeetupEvent[] {
  const events: MeetupEvent[] = [];
  let cur: Record<string, { value: string; params: Record<string, string> }> | null = null;
  for (const line of unfold(text)) {
    if (line === "BEGIN:VEVENT") { cur = {}; continue; }
    if (line === "END:VEVENT") {
      if (cur) {
        const start = cur.DTSTART && toIst(cur.DTSTART.value, cur.DTSTART.params.TZID);
        const title = cur.SUMMARY && unescapeText(cur.SUMMARY.value);
        const url = cur.URL?.value.trim();
        if (start && title && url && isMeetupUrl(url) && cur.STATUS?.value !== "CANCELLED") {
          const loc = cur.LOCATION ? unescapeText(cur.LOCATION.value) : "";
          // Online only when Meetup says so. The feed often has no LOCATION at all (online or not), so a missing
          // venue means "in person" here; the event format from Meetup's events page (formatsFrom) then corrects it.
          const online = /online/i.test(loc);
          events.push({
            id: cur.UID?.value ?? url,
            title,
            startsAt: start,
            endsAt: cur.DTEND && toIst(cur.DTEND.value, cur.DTEND.params.TZID),
            online,
            location: online ? "Online" : loc || "In person",
            url,
            description: cur.DESCRIPTION ? unescapeText(cur.DESCRIPTION.value) : "",
          });
        }
      }
      cur = null;
      continue;
    }
    if (!cur) continue;
    const colon = line.indexOf(":");
    if (colon < 0) continue;
    const [name, ...rawParams] = line.slice(0, colon).split(";");
    const params = Object.fromEntries(rawParams.map((p) => p.split("=") as [string, string]));
    cur[name.toUpperCase()] = { value: line.slice(colon + 1), params };
  }
  return events.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

/** Only events that have not ended yet. */
export function upcoming(events: MeetupEvent[], now = new Date()): MeetupEvent[] {
  return events.filter((e) => !hasEnded(e, now.getTime()));
}

export type EventFormat = { online: boolean; location: string };

/**
 * Online or in person for each upcoming event, from the JSON Meetup embeds in its Upcoming events page
 * (eventType "ONLINE" / isOnline true; otherwise in person, with the venue name and city when Meetup has them).
 * Keyed by the event's numeric id. Undefined if the page has no event data.
 */
export function formatsFrom(html: string): Map<string, EventFormat> | undefined {
  const json = /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/.exec(html)?.[1];
  if (!json) return undefined;
  let state: Record<string, { eventUrl?: string; isOnline?: boolean; eventType?: string; venue?: { __ref?: string } | null; name?: string; city?: string }>;
  try {
    state = JSON.parse(json)?.props?.pageProps?.__APOLLO_STATE__ ?? {};
  } catch {
    return undefined;
  }
  const out = new Map<string, EventFormat>();
  for (const [key, e] of Object.entries(state)) {
    if (!key.startsWith("Event:") || !e.eventUrl) continue;
    const id = /\/events\/(\d+)/.exec(e.eventUrl)?.[1];
    if (!id) continue;
    const online = e.isOnline === true || e.eventType === "ONLINE";
    const v = e.venue?.__ref ? state[e.venue.__ref] : undefined;
    const name = v?.name?.trim() ?? "";
    const city = v?.city?.trim() ?? "";
    const venue = /online/i.test(name) ? "" : [name, city && !name.includes(city) ? city : ""].filter(Boolean).join(", ");
    out.set(id, { online, location: online ? "Online" : venue || "In person" });
  }
  return out.size ? out : undefined;
}

/** The Upcoming page's format wins over the feed; events it doesn't list keep the feed's value. */
export function applyFormats(events: MeetupEvent[], formats: Map<string, EventFormat> | undefined): MeetupEvent[] {
  if (!formats) return events;
  return events.map((e) => {
    const f = formats.get(/\/events\/(\d+)/.exec(e.url)?.[1] ?? "");
    if (!f) return e;
    // A venue already in the feed is kept for in-person events (it has the full address)
    return { ...e, online: f.online, location: f.online ? "Online" : e.location !== "In person" && !/online/i.test(e.location) ? e.location : f.location };
  });
}

const UPCOMING_URL = "https://www.meetup.com/awsaimlindia/events/?type=upcoming";
let lastFormats: Map<string, EventFormat> | undefined;

let lastGood: MeetupEvent[] | null = null;

/**
 * Events in Meetup's feed (upcoming at the time it was read), re-read every 5 minutes. Callers drop the ones
 * that have ended (`upcoming`, or `splitEvents` in lib/events.ts). If Meetup can't be reached, returns the
 * last good list this server has seen, or null (the page then shows a "See all events on Meetup" link). Never throws.
 */
export async function fetchMeetupEvents(): Promise<MeetupEvent[] | null> {
  const text = await readMeetup(MEETUP_ICAL_URL, REFRESH.events, "text/calendar");
  if (text?.includes("BEGIN:VCALENDAR")) {
    try {
      lastGood = parseIcs(text);
    } catch (err) {
      console.warn("[meetup] iCal feed unreadable, using last good events:", (err as Error).message);
    }
  } else if (text !== undefined) console.warn("[meetup] iCal feed is not a calendar, using last good events");
  if (!lastGood) return lastGood;
  const page = await readMeetup(UPCOMING_URL, REFRESH.events, "text/html");
  const formats = page ? formatsFrom(page) : undefined;
  if (formats) lastFormats = formats;
  else console.warn(`[meetup] Upcoming page ${page ? "changed shape" : "unreachable"}: ${lastFormats ? "using the last good formats" : "online/in person from the feed only"}`);
  return applyFormats(lastGood, formats ?? lastFormats);
}
