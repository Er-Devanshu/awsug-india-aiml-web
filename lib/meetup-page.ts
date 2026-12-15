/**
 * Figures read from the group's public Meetup pages, once a day (approved by Devanshu, 11 Dec 2026):
 *  - the group page (meetup.com/awsaimlindia/): member count and the average event rating;
 *  - the Past events page (…/events/?type=past): every past event, with its RSVP ("going") count, format,
 *    venue and status (Meetup lists only the 10 newest there, so lib/past-events.ts keeps the full archive). Meetup's iCal feed lists upcoming events only, so this replaces typing past events by hand.
 * Both are read from the JSON Meetup embeds in the page (__NEXT_DATA__ / the stats object). One request per page
 * per day (cached 24 h), a short timeout, a plain User-Agent. If a page can't be read or its shape changes,
 * the site falls back to the hand-entered values (lib/site.ts community, lib/past-events.ts) and never breaks.
 */
import { site } from "./site.ts";
import { pastEvents as handPast, type PastEvent } from "./past-events.ts";

const GROUP_URL = site.meetupUrl;
const PAST_URL = `${site.meetupUrl}events/?type=past`;

export type Community = { members: number; rating: number; ratings: number };

/** Member count and average rating from the group page's embedded stats, or undefined if they aren't there. */
export function communityFrom(html: string): Community | undefined {
  // Each value is found inside its own object, whatever order Meetup writes the keys in
  const members = /"memberCounts":\{[^}]*?"all":(\d+)/.exec(html)?.[1];
  const ratings = /"eventRatings":\{[^}]*\}/.exec(html)?.[0];
  const average = ratings && /"average":([\d.]+)/.exec(ratings)?.[1];
  const total = ratings && /"total":(\d+)/.exec(ratings)?.[1];
  if (!members || !average || !total) return undefined;
  const out = { members: Number(members), rating: Math.round(Number(average) * 10) / 10, ratings: Number(total) };
  return out.members > 0 && out.rating > 0 && out.rating <= 5 ? out : undefined;
}

/** Emoji and flags removed from a title, as on the rest of the site. */
export function cleanTitle(t: string): string {
  return t.replace(/[\p{Extended_Pictographic}\p{Regional_Indicator}️‍]/gu, "").replace(/\s{2,}/g, " ").trim();
}

type ApolloEvent = {
  id?: string; title?: string; eventUrl?: string; dateTime?: string; isOnline?: boolean; eventType?: string;
  status?: string; venue?: { __ref?: string } | null; going?: { totalCount?: number } | null;
};
type ApolloVenue = { name?: string; city?: string };

/** Past events from the Past events page's embedded Apollo state, newest first, or undefined if not found. */
export function pastEventsFrom(html: string): PastEvent[] | undefined {
  const json = /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/.exec(html)?.[1];
  if (!json) return undefined;
  let state: Record<string, unknown>;
  try {
    state = JSON.parse(json)?.props?.pageProps?.__APOLLO_STATE__ ?? {};
  } catch {
    return undefined;
  }
  const events: PastEvent[] = [];
  for (const [key, value] of Object.entries(state)) {
    if (!key.startsWith("Event:")) continue;
    const e = value as ApolloEvent;
    if (!e.title || !e.dateTime || !e.eventUrl || (e.status !== "PAST" && e.status !== "CANCELLED")) continue;
    const online = e.isOnline === true || e.eventType === "ONLINE";
    const v = (e.venue?.__ref ? state[e.venue.__ref] : undefined) as ApolloVenue | undefined;
    const name = v?.name?.trim() ?? "";
    const city = v?.city?.trim() ?? "";
    const location = online ? "Online" : [name, city && !name.includes(city) ? city : ""].filter(Boolean).join(", ") || "In person";
    events.push({
      title: cleanTitle(e.title),
      startsAt: e.dateTime,
      online,
      location,
      attendees: e.going?.totalCount,
      url: e.eventUrl.endsWith("/") ? e.eventUrl : `${e.eventUrl}/`,
      ...(e.status === "CANCELLED" ? { cancelled: true } : {}),
    });
  }
  if (!events.length) return undefined;
  return events.sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));
}

const idOf = (url: string) => /\/events\/(\d+)/.exec(url)?.[1] ?? url;

/**
 * Live past events merged with the hand list: Meetup wins for title, date, format, venue, RSVPs and status;
 * the hand list keeps what Meetup doesn't have (recording, slides, a local cover) and any event Meetup no longer lists.
 */
export function mergePast(live: PastEvent[] | undefined, hand: PastEvent[] = handPast): PastEvent[] {
  if (!live) return hand;
  const byId = new Map(hand.map((e) => [idOf(e.url), e]));
  const merged = live.map((e) => {
    const h = byId.get(idOf(e.url));
    // The hand list's venue wins: it is spelled as we want it on the site
    return h ? { ...e, location: h.location, recording: h.recording, slides: h.slides, image: h.image } : e;
  });
  const seen = new Set(live.map((e) => idOf(e.url)));
  for (const h of hand) if (!seen.has(idOf(h.url))) merged.push(h);
  return merged.sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt));
}

async function fetchHtml(url: string): Promise<string | undefined> {
  try {
    const res = await fetch(url, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(6000),
      headers: { "user-agent": "AWSUGIndiaAIML-website/1.0", accept: "text/html" },
    } as RequestInit);
    return res.ok ? await res.text() : undefined;
  } catch {
    return undefined;
  }
}

/** Members and rating from Meetup, or the hand-entered values in lib/site.ts. Never throws. */
let lastCommunity: Community | undefined;
let lastPast: PastEvent[] | undefined;

/** Members and rating from Meetup; else the last good values this server read, else lib/site.ts. Never throws. */
export async function getCommunity(): Promise<Community> {
  const html = await fetchHtml(GROUP_URL);
  const live = html ? communityFrom(html) : undefined;
  if (live) return (lastCommunity = live);
  console.warn(`[meetup] group page ${html ? "changed shape" : "unreachable"}: using ${lastCommunity ? "the last good" : "the hand-kept"} members and rating`);
  return lastCommunity ?? site.community;
}

/** All past events from Meetup merged with lib/past-events.ts, or the hand list alone. Never throws. */
export async function getPastEvents(): Promise<PastEvent[]> {
  const html = await fetchHtml(PAST_URL);
  const live = html ? pastEventsFrom(html) : undefined;
  if (live) {
    lastPast = live;
    // Meetup's page lists only the 10 newest; older ones stay on the site only if they are in lib/past-events.ts
    if (live.length >= 10) console.warn("[meetup] the Past page shows its 10-event limit: add ended events to lib/past-events.ts");
  } else console.warn(`[meetup] Past page ${html ? "changed shape" : "unreachable"}: using ${lastPast ? "the last good list" : "lib/past-events.ts"}`);
  return mergePast(live ?? lastPast);
}
