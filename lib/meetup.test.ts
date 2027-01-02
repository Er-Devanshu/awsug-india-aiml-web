import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { applyFormats, formatsFrom, parseIcs, toIst, unfold, upcoming } from "./meetup.ts";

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
  // The feed has no LOCATION for this one and nothing marks it online, so from the feed alone it is in person
  assert.equal(ev[0].online, false);
  assert.equal(ev[0].location, "In person");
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

const upcomingPage = readFileSync(new URL("./fixtures/meetup-upcoming.html", import.meta.url), "utf8");
const noVenue = readFileSync(new URL("./fixtures/meetup-in-person-no-venue.ics", import.meta.url), "utf8");

test("format: no location and no online mark means in person, never online", () => {
  const [ev, marked] = parseIcs(noVenue);
  assert.equal(ev.online, false);
  assert.equal(ev.location, "In person");
  assert.equal(marked.online, true);
  assert.equal(marked.location, "Online");
});

test("format: the Upcoming page decides (online, physical with venue, physical without venue)", () => {
  const f = formatsFrom(upcomingPage)!;
  assert.deepEqual(f.get("317655013"), { online: true, location: "Online" });
  assert.deepEqual(f.get("317990782"), { online: false, location: "Four Points by Sheraton Ahmedabad" });
  assert.deepEqual(f.get("317000001"), { online: false, location: "In person" });
  assert.equal(formatsFrom("<html>no data</html>"), undefined);
});

test("format: page says online while the feed is empty, so it is online; the 30 Jan event stays in person", () => {
  const f = formatsFrom(upcomingPage);
  const feed = parseIcs(ics); // 317655013 has no LOCATION in the feed
  const voice = applyFormats(feed, f).find((e) => e.url.includes("317655013"))!;
  assert.equal(voice.online, true);
  const jan30 = applyFormats(parseIcs(noVenue), f)[0];
  assert.equal(jan30.online, false);
  assert.equal(jan30.location, "Four Points by Sheraton Ahmedabad");
});

test("format: without page data the feed value stays, and a feed venue is kept", () => {
  const feed = parseIcs(ics);
  assert.deepEqual(applyFormats(feed, undefined), feed);
  const venue = applyFormats(feed, new Map([["999", { online: false, location: "X" }]]))[2];
  assert.equal(venue.location, "Example Tech Park, Level 3 (12 MG Road, Bengaluru, India)");
});

test("events whose link is not a Meetup page are skipped", () => {
  const event = (url: string) => `BEGIN:VEVENT\nDTSTART:20270116T133000Z\nSUMMARY:Talk\nURL:${url}\nEND:VEVENT`;
  const bad = ["javascript:alert(1)", "https://evil.example/events/1/", "http://www.meetup.com/a/events/1/", "https://www.meetup.com.evil.example/", "https://www.meetup.com@evil.example/"];
  assert.deepEqual(parseIcs(bad.map(event).join("\n")), []);
  assert.equal(parseIcs(event("https://www.meetup.com/awsaimlindia/events/1/")).length, 1);
});
