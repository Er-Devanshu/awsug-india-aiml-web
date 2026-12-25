/**
 * The calendar file (.ics, RFC 5545) behind "Add to calendar" on /events. Google, Apple and Outlook calendars read it.
 * Pure text only: components/events-v2/AddToCalendar.tsx turns it into a download in the browser.
 */
import type { EventItem } from "./events.ts";

/** What the file needs from an event. */
export type CalendarEvent = Pick<EventItem, "id" | "title" | "startsAt" | "endsAt" | "location" | "url" | "summary">;

const HOUR = 3600_000;
const utf8 = new TextEncoder();

/** 2026-12-18T19:00:00+05:30 -> 20261218T133000Z */
const utc = (ms: number) => new Date(ms).toISOString().replace(/\.\d+/, "").replace(/[-:]/g, "");

/** Text values escape backslash, semicolon and comma, and write a line break as \n. */
export function escapeText(v: string): string {
  return v.replace(/\r\n?/g, "\n").replace(/[\\;,]/g, "\\$&").replace(/\n/g, "\\n");
}

/** Split a line longer than 75 octets: each further line starts with a space. Never cuts a character in half. */
export function fold(line: string): string {
  let out = "";
  let size = 0;
  for (const ch of line) {
    const n = utf8.encode(ch).length;
    if (size + n > 75) { out += "\r\n "; size = 1; }
    out += ch;
    size += n;
  }
  return out;
}

/** One event as a calendar file. With no end time (or one that isn't after the start), it lasts an hour. */
export function icsFor(e: CalendarEvent, now = Date.now()): string {
  const start = new Date(e.startsAt).getTime();
  const end = e.endsAt ? new Date(e.endsAt).getTime() : NaN;
  const description = [e.summary, `Details and RSVP on Meetup: ${e.url}`].filter(Boolean).join("\n\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AWS User Group India AI/ML//Events//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${escapeText(e.id)}`, // Meetup's own id, so adding the event twice doesn't make two
    `DTSTAMP:${utc(now)}`,
    `DTSTART:${utc(start)}`,
    `DTEND:${utc(end > start ? end : start + 2 * HOUR)}`, // two hours when Meetup gives no end, as on the site (lib/when.ts)
    `SUMMARY:${escapeText(e.title)}`,
    `LOCATION:${escapeText(e.location)}`,
    `DESCRIPTION:${escapeText(description)}`,
    `URL:${e.url}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].map((l) => fold(l) + "\r\n").join("");
}

/** File name from the title, e.g. "AI-DLC in practice" -> ai-dlc-in-practice.ics */
export function icsFileName(title: string): string {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 60).replace(/^-+|-+$/g, "");
  return `${slug || "event"}.ics`;
}
