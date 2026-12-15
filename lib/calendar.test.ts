import { test } from "node:test";
import assert from "node:assert/strict";
import { escapeText, fold, icsFileName, icsFor, type CalendarEvent } from "./calendar.ts";
import { parseIcs, unfold } from "./meetup.ts";

const event: CalendarEvent = {
  id: "event_123@meetup.com",
  title: "Agents, RAG; and more",
  startsAt: "2026-12-18T19:00:00+05:30",
  endsAt: "2026-12-18T20:30:00+05:30",
  location: "Tech Park, Pune",
  url: "https://www.meetup.com/awsaimlindia/events/123/",
  summary: "A hands-on evening.",
};
const now = Date.UTC(2026, 11, 13, 6, 5, 4);
const bytes = (s: string) => new TextEncoder().encode(s).length;

test("times are in UTC, and the id stays the same each time", () => {
  const lines = unfold(icsFor(event, now));
  for (const l of ["UID:event_123@meetup.com", "DTSTAMP:20261213T060504Z", "DTSTART:20261218T133000Z", "DTEND:20261218T150000Z", `URL:${event.url}`]) assert.ok(lines.includes(l), l);
  assert.ok(icsFor(event, now + 5000).includes("UID:event_123@meetup.com\r\n"));
});

test("without a usable end time the event lasts two hours", () => {
  assert.ok(icsFor({ ...event, endsAt: undefined }, now).includes("DTEND:20261218T153000Z\r\n"));
  assert.ok(icsFor({ ...event, endsAt: event.startsAt }, now).includes("DTEND:20261218T153000Z\r\n"));
});

test("text is escaped", () => {
  assert.equal(escapeText("a\\b; c, d\r\ne\nf"), "a\\\\b\\; c\\, d\\ne\\nf");
  const lines = unfold(icsFor(event, now));
  assert.ok(lines.includes("SUMMARY:Agents\\, RAG\\; and more"));
  assert.ok(lines.includes("LOCATION:Tech Park\\, Pune"));
  assert.ok(lines.includes(`DESCRIPTION:A hands-on evening.\\n\\nDetails and RSVP on Meetup: ${event.url}`));
});

test("lines end in CRLF and fold at 75 octets without cutting a character", () => {
  assert.equal(fold("x".repeat(75)), "x".repeat(75));
  assert.equal(fold("x".repeat(76)), `${"x".repeat(75)}\r\n x`);
  const title = "नमस्ते 🚀 – ".repeat(20).trim();
  const ics = icsFor({ ...event, title }, now);
  assert.ok(ics.endsWith("END:VCALENDAR\r\n"));
  assert.ok(!/[^\r]\n|\r[^\n]/.test(ics));
  for (const l of ics.split("\r\n")) assert.ok(bytes(l) <= 75, l);
  assert.ok(unfold(ics).includes(`SUMMARY:${title}`));
});

test("the site's own feed reader reads the file back", () => {
  const [e] = parseIcs(icsFor(event, now));
  assert.deepEqual([e.id, e.title, e.startsAt, e.endsAt, e.location, e.url], [event.id, event.title, event.startsAt, event.endsAt, event.location, event.url]);
});

test("file names are plain", () => {
  assert.equal(icsFileName("AI-DLC in practice: Part 2!"), "ai-dlc-in-practice-part-2.ics");
  assert.equal(icsFileName("नमस्ते"), "event.ics");
});
