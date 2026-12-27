/**
 * Helpers for the /events page (app/events/page.tsx, components/events-v2/), brought over from the redesigned site.
 * Pure functions on top of the shared event data (lib/events.ts, lib/when.ts); nothing else on the site uses them.
 */
import { when } from "./when.ts";

/**
 * "Online", or the venue and its city: Meetup's street address in brackets and trailing state, country and postcode
 * parts are dropped, the city is kept. "Queen's University Belfast, GIFT City Campus, Gandhinagar" stays whole.
 */
export function placeName(e: { online: boolean; location: string }): string {
  if (e.online) return "Online";
  const parts = e.location.replace(/\s*\([^)]*\)/g, "").split(",").map((p) => p.trim()).filter(Boolean);
  while (parts.length > 1 && /^([A-Za-z]{2}|\d[\d\s]{4,}|india)$/i.test(parts[parts.length - 1])) parts.pop();
  return (parts.length > 3 ? [parts[0], parts[1], parts[parts.length - 1]] : parts).join(", ");
}

/** The place line on event cards: "Online", or "In person · " and the venue with its city (never a made-up place). */
export function whereLabel(e: { online: boolean; location: string }): string {
  if (e.online) return "Online";
  const place = placeName(e);
  return place && !/^in person$/i.test(place) ? `In person · ${place}` : "In person";
}

/** `when` (lib/when.ts) with three-letter months everywhere: en-IN writes "Sept", the Events page shows "Sep". */
export function when3(iso: string) {
  const w = when(iso);
  return { ...w, mon: w.mon.slice(0, 3), MON: w.MON.slice(0, 3) };
}

/** "soon" until the start, "live" until the end (two hours without an end time), then "ended". */
export type Phase = "soon" | "live" | "ended";
export function phaseOf(e: { startsAt: string; endsAt?: string }, now: number): Phase {
  const start = Date.parse(e.startsAt);
  const end = e.endsAt ? Date.parse(e.endsAt) : start + 2 * 3_600_000;
  return now < start ? "soon" : now < end ? "live" : "ended";
}
