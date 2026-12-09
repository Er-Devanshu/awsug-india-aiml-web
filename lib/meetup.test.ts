import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseIcs, toIst, unfold, upcoming } from "./meetup.ts";

// A copy of the real feed (meetup.com/awsaimlindia/events/ical/, 9 Dec 2026) plus two test events:
// an in-person one with a UTC time and a folded LOCATION, and a cancelled one.
const ics = readFileSync(new URL("./fixtures/meetup.ics", import.meta.url), "utf8");

test("unfolds continuation lines", () => {
  assert.deepEqual(unfold("A:one\r\n two\r\n\tthree\r\nB:x"), ["A:onetwothree", "B:x"]);
});

test("times: TZID, UTC and floating all come out in IST", () => {
  assert.equal(toIst("20261218T190000", "Asia/Kolkata"), "2026-12-18T19:00:00+05:30");
  assert.equal(toIst("20270210T043000Z"), "2027-02-10T10:00:00+05:30");
  assert.equal(toIst("20270210T120000", "Europe/London"), "2027-02-10T17:30:00+05:30");
  assert.equal(toIst("20270210T120000"), "2027-02-10T12:00:00+05:30");
  assert.equal(toIst("not a date"), undefined);
});

test("parses the real feed: titles, links, online, soonest first, cancelled skipped", () => {
  const ev = parseIcs(ics);
  assert.equal(ev.length, 3);
  assert.deepEqual(ev.map((e) => e.startsAt), ["2026-12-18T19:00:00+05:30", "2027-01-16T19:00:00+05:30", "2027-02-10T10:00:00+05:30"]);
  assert.equal(ev[0].title, "AI-DLC in practice");
  assert.equal(ev[0].url, "https://www.meetup.com/awsaimlindia/events/317367143/");
  assert.equal(ev[0].endsAt, "2026-12-18T19:30:00+05:30");
  assert.equal(ev[0].online, true);
  assert.equal(ev[0].location, "Online");
  assert.match(ev[0].description, /AI-DLC \(AI-Driven Development Life Cycle\)/);
  assert.match(ev[0].description, /In this session, I'll/);
});

test("venue events: escaped commas and folded LOCATION", () => {
  const venue = parseIcs(ics)[2];
  assert.equal(venue.title, "Hands-on workshop: RAG with Amazon Bedrock, in person");
  assert.equal(venue.online, false);
  assert.equal(venue.location, "Example Tech Park, Level 3 (12 MG Road, Bengaluru, India)");
});

test("upcoming drops events that have ended", () => {
  const ev = parseIcs(ics);
  assert.equal(upcoming(ev, new Date("2026-12-18T14:30:00Z")).length, 2); // first one ended at 19:30 IST
  assert.equal(upcoming(ev, new Date("2026-12-01T00:00:00Z")).length, 3);
});

test("garbage in, nothing out", () => {
  assert.deepEqual(parseIcs("hello"), []);
  assert.deepEqual(parseIcs("BEGIN:VEVENT\nSUMMARY:No date\nEND:VEVENT"), []);
});
