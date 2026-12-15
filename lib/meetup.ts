/**
 * Upcoming events straight from Meetup, through the group's public iCal feed (no API key, no scraping).
 * The feed lists only UPCOMING events; past events are not in it.
 *
 * `parseIcs` is pure and unit-tested (lib/meetup.test.ts). `fetchMeetupEvents` asks Next.js to cache the
 * feed for 24 hours (ISR), so the site refreshes itself once a day with no cron job or database.
 */
import { hasEnded } from "./when.ts";

const MEETUP_ICAL_URL = "https://www.meetup.com/awsaimlindia/events/ical/";
const REFRESH_SECONDS = 86_400; // 24 hours

export type MeetupEvent = {
  id: string;
  title: string;
  startsAt: string; // ISO 8601 in IST, e.g. 2026-12-18T19:00:00+05:30
  endsAt?: string;
  online: boolean;
  location: string; // "Online", or the venue as Meetup gives it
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

/** Parse VEVENTs from an iCal feed. Events without a title, start or link are skipped. Sorted soonest first. */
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
        if (start && title && url && cur.STATUS?.value !== "CANCELLED") {
          const loc = cur.LOCATION ? unescapeText(cur.LOCATION.value) : "";
          // Online only when Meetup says so: it marks online events "Online" and gives them no venue in the feed.
          const online = !loc || /online/i.test(loc);
          events.push({
            id: cur.UID?.value ?? url,
            title,
            startsAt: start,
            endsAt: cur.DTEND && toIst(cur.DTEND.value, cur.DTEND.params.TZID),
            online,
            location: online ? "Online" : loc,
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

let lastGood: MeetupEvent[] | null = null;

/**
 * Events in Meetup's feed (upcoming at the time it was read), cached for 24 hours. Callers drop the ones
 * that have ended (`upcoming`, or `splitEvents` in lib/events.ts). If Meetup can't be reached, returns the
 * last good list this server has seen, or null (the page then shows a "See all events on Meetup" link). Never throws.
 */
export async function fetchMeetupEvents(): Promise<MeetupEvent[] | null> {
  try {
    const res = await fetch(MEETUP_ICAL_URL, { next: { revalidate: REFRESH_SECONDS }, signal: AbortSignal.timeout(6000), headers: { "user-agent": "AWSUGIndiaAIML-website/1.0", accept: "text/calendar" } } as RequestInit);
    if (!res.ok) throw new Error(`Meetup iCal ${res.status}`);
    const text = await res.text();
    if (!text.includes("BEGIN:VCALENDAR")) throw new Error("Meetup iCal: not a calendar");
    lastGood = parseIcs(text);
  } catch (err) {
    console.warn("[meetup] using last good events:", (err as Error).message);
  }
  return lastGood;
}
