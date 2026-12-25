/**
 * The cards for the changing banner stack at the top of /events (components/events-v2/HeroDeck.tsx): every session
 * with a banner, upcoming first (soonest first), then held sessions (newest first). Cancelled sessions and sessions
 * without a banner yet are left out, so a new one joins by itself once Meetup shows its banner.
 * Each card uses Meetup's full-resolution banner where we know it (measured 23 Dec 2026, the same list as v2's
 * lib/event-images.ts), else the cover the page already resolved (local 600 px copy or the Meetup preview image).
 */
import type { EventItem } from "./events.ts";
import { meetupEventId } from "./event-images.ts";

const MEETUP = "https://secure.meetupstatic.com/photos/event/";
/** Meetup's full-resolution banner file per event ID. Past banners don't change. */
const HIGHRES: Record<string, string> = {
  "317655013": "4/c/d/7/highres_537379671.jpeg", // Building Real-Time Voice Agents… (16 Jan 2027)
  "317367143": "3/4/1/d/highres_537073341.jpeg", // AI-DLC in practice
  "316513904": "c/0/1/d/highres_536089181.jpeg", // Combining S3 Vectors and S3 Annotations…
  "316381111": "8/b/a/1/highres_535955745.jpeg", // Interoperable Voice AI for Healthcare…
  "316381250": "8/c/4/e/highres_535955918.jpeg", // AI in Motion…
  "316894184": "b/0/0/f/highres_536505071.jpeg", // AWS Community Carnival
  "316267631": "8/b/d/9/highres_535835801.jpeg", // The Bedrock Console, End to End…
  "316277663": "a/f/4/0/highres_535844864.jpeg", // Generative AI: From Fundamentals to AWS
  "315915415": "1/5/3/highres_535440339.jpeg", // Simplifying Cloud Migration…
  "315430161": "7/c/0/d/highres_534931757.jpeg", // Independence Day Special…
  "315544323": "1/7/f/4/highres_535086132.jpeg", // AI for Security Beginners…
};
/**
 * Banners whose file has a dark strip along one edge: shown enlarged from the opposite edge just enough to crop it,
 * never stretched. 316381111 has a 6 px black strip on the right of its 600 px copy (1%).
 */
const TRIM: Record<string, number> = { "316381111": 1.03 };

export type DeckCard = { id: string; title: string; src: string; fallback?: string; trim?: number };

const t = (e: EventItem) => Date.parse(e.startsAt);

export function deckCards(upcoming: EventItem[], past: EventItem[]): DeckCard[] {
  const usable = (e: EventItem) => !e.cancelled && Boolean(e.image);
  const list = [
    ...upcoming.filter(usable).sort((a, b) => t(a) - t(b)),
    ...past.filter(usable).sort((a, b) => t(b) - t(a)),
  ];
  const seen = new Set<string>();
  const cards: DeckCard[] = [];
  for (const e of list) {
    const mid = meetupEventId(e.url) ?? e.id;
    if (seen.has(mid)) continue;
    seen.add(mid);
    const hi = HIGHRES[mid];
    cards.push({ id: mid, title: e.title, src: hi ? MEETUP + hi : e.image!, fallback: hi ? e.image : undefined, trim: TRIM[mid] });
  }
  return cards;
}
