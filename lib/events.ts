/**
 * One list of events for the site: upcoming ones from Meetup (lib/meetup.ts) and past ones entered by hand
 * (lib/past-events.ts). An upcoming event that has ended moves to Past automatically. Topics are derived
 * from each event's title and description with simple keyword rules, so filters need no manual tagging.
 */
import type { MeetupEvent } from "./meetup.ts";
import type { PastEvent } from "./past-events.ts";
import { meetupEventId } from "./event-images.ts";
import { hasEnded } from "./when.ts";

export type EventItem = {
  id: string;
  title: string;
  startsAt: string;
  endsAt?: string;
  online: boolean;
  location: string;
  url: string;
  summary: string;
  topics: string[];
  attendees?: number;
  cancelled?: boolean;
  recording?: string;
  slides?: string;
  image?: string; // cover, resolved on the server (lib/event-images.ts)
};

const TOPICS: [string, RegExp][] = [
  ["GenAI", /\b(gen(erative)? ?ai|bedrock|llm|foundation model|rag|nova|prompt)\b/i],
  ["Agents", /\bagent(s|ic)?\b/i],
  ["Data", /\b(data|s3|vector|streaming|kinesis|flink|analytics|glue|athena)\b/i],
  ["Security", /\b(secur(e|ity|ing)|guardrail|audit|compliance|detect)\b/i],
  ["Voice", /\b(voice|speech|audio)\b/i],
  ["Cloud & Migration", /\b(migration|vmware|transform|devops|mlops|ci\/cd)\b/i],
  ["Community", /\b(carnival|community|meetup|networking)\b/i],
];

export function topicsFor(text: string): string[] {
  return TOPICS.filter(([, re]) => re.test(text)).map(([t]) => t).slice(0, 3);
}

/** First paragraph of a description, without Meetup's group-name line and markdown, cut to about `max` characters. */
export function summarise(description: string, max = 170): string {
  const lines = description.split("\n").map((l) => l.replace(/[*#_`>]/g, "").trim()).filter(Boolean);
  const body = lines.filter((l) => !/^AWS User Group India AI ?ML$/i.test(l)).join(" ");
  if (body.length <= max) return body;
  const cut = body.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.\s]+$/, "") + "…";
}

export function fromMeetup(e: MeetupEvent): EventItem {
  return { id: e.id, title: e.title, startsAt: e.startsAt, endsAt: e.endsAt, online: e.online, location: e.location, url: e.url, summary: summarise(e.description), topics: topicsFor(`${e.title} ${e.description}`) };
}

export function fromPast(e: PastEvent): EventItem {
  return { id: `past-${e.startsAt}`, title: e.title, startsAt: e.startsAt, online: e.online, location: e.location, url: e.url, summary: "", topics: topicsFor(e.title), attendees: e.attendees, cancelled: e.cancelled, recording: e.recording, slides: e.slides, image: e.image };
}

/** The same event in both lists: the same Meetup ID, or the same day and title start when a link has none. */
const same = (a: EventItem, b: EventItem) => {
  const [x, y] = [meetupEventId(a.url), meetupEventId(b.url)];
  return x && y ? x === y : a.startsAt.slice(0, 10) === b.startsAt.slice(0, 10) && a.title.slice(0, 24).toLowerCase() === b.title.slice(0, 24).toLowerCase();
};

/** Split into upcoming (soonest first) and past (newest first). Ended feed events join Past unless already listed. */
export function splitEvents(feed: EventItem[], past: EventItem[], now = Date.now()) {
  const upcoming = feed.filter((e) => !hasEnded(e, now)).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const moved = feed.filter((e) => hasEnded(e, now) && !past.some((p) => same(p, e)));
  const allPast = [...past, ...moved].sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  return { upcoming, past: allPast };
}

/**
 * Event figures for the home KPI strip, from the same data as /events (refreshed with the Meetup feed every 24 h).
 * Held = past events (the hand-kept list plus feed events that have ended), cancelled ones excluded.
 * RSVPs = attendee counts of held events, plus the "going" counts of upcoming events when every one of them could
 * be read (`going`, in upcoming order); if any is missing, upcoming RSVPs are left out rather than show a partial total.
 */
export function eventStats(feed: EventItem[], past: EventItem[], now = Date.now(), going?: (number | undefined)[]) {
  const split = splitEvents(feed, past, now);
  const held = split.past.filter((e) => !e.cancelled);
  const series = held.slice().reverse().map((e) => ({ n: e.attendees ?? 0, upcoming: false })); // oldest first
  const withUpcoming = !!going && going.length === split.upcoming.length && going.every((n) => typeof n === "number");
  if (withUpcoming) for (const n of going as number[]) series.push({ n, upcoming: true });
  return {
    upcoming: split.upcoming.length,
    hosted: held.length,
    total: split.upcoming.length + held.length,
    rsvps: series.reduce((a, s) => a + s.n, 0),
    rsvpSessions: series.length,
    series,
  };
}
