import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseIcs } from "./meetup.ts";
import { fromMeetup, fromPast, splitEvents, summarise, topicsFor } from "./events.ts";
import { pastEvents } from "./past-events.ts";
import type { EventItem } from "./events.ts";

const feed = parseIcs(readFileSync(new URL("./fixtures/meetup.ics", import.meta.url), "utf8")).map(fromMeetup);
const past = pastEvents.map(fromPast);

test("topics come from the title and description", () => {
  assert.deepEqual(topicsFor("Building Real-Time Voice Agents with Strands Agents Bidi"), ["Agents", "Voice"]);
  assert.deepEqual(topicsFor("AI for Security Beginners: Detect, Analyze & Respond with Amazon Bedrock"), ["GenAI", "Security"]);
  assert.deepEqual(topicsFor("Hello"), []);
});

test("summary drops the group-name line and markdown, and cuts at a word", () => {
  const s = summarise("AWS User Group India AI ML\n**Takeaways:** one two three four five", 20);
  assert.equal(s, "Takeaways: one two…");
});

test("ended feed events move to Past; nothing is listed twice", () => {
  const { upcoming, past: p } = splitEvents(feed, past, new Date("2026-12-19T00:00:00+05:30").getTime());
  assert.deepEqual(upcoming.map((e) => e.title.slice(0, 12)), ["Building Rea", "Hands-on wor"]);
  assert.equal(p[0].title, "AI-DLC in practice"); // newest first
  assert.equal(p.length, past.length + 1);
  const again = splitEvents([...feed, ...feed.slice(0, 1)], [...past, p[0]], new Date("2026-12-19T00:00:00+05:30").getTime());
  assert.equal(again.past.filter((e) => e.title === "AI-DLC in practice").length, 1);
});

test("the past list is real and complete: 10 entries, 9 held, newest first in the file", () => {
  assert.equal(pastEvents.length, 10);
  assert.equal(pastEvents.filter((e) => !e.cancelled).length, 9);
  const sorted = [...pastEvents].sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  assert.deepEqual(pastEvents, sorted);
});

import { goingFrom, meetupEventId, ogImageFrom } from "./event-images.ts";

test("event images: Meetup IDs and og:image from Meetup's image host only", () => {
  assert.equal(meetupEventId("https://www.meetup.com/awsaimlindia/events/317367143/"), "317367143");
  assert.equal(meetupEventId("https://www.meetup.com/awsaimlindia/events/?type=past"), undefined);
  assert.equal(meetupEventId("https://example.com/meetup.com/x/events/317367143/"), undefined);
  assert.equal(ogImageFrom('<meta property="og:image" content="https://secure.meetupstatic.com/photos/event/3/4/1/d/600_537073341.jpeg" data-next-head=""/>'), "https://secure.meetupstatic.com/photos/event/3/4/1/d/600_537073341.jpeg");
  assert.equal(ogImageFrom('<meta property="og:image" content="https://evil.example/x.jpg">'), undefined);
  assert.equal(ogImageFrom("<html></html>"), undefined);
});

import { eventStats } from "./events.ts";

test("eventStats: hosted excludes cancelled, ended feed events count as hosted, RSVPs are summed", () => {
  const ev = (id: string, startsAt: string, extra: Partial<EventItem> = {}): EventItem => ({ id, title: id, startsAt, online: true, location: "Online", url: "u", summary: "", topics: [], ...extra });
  const past = [ev("a", "2026-10-01T10:00:00+05:30", { attendees: 40 }), ev("b", "2026-10-10T10:00:00+05:30", { attendees: 20, cancelled: true }), ev("c", "2026-11-01T10:00:00+05:30", { attendees: 60 })];
  const feed = [ev("d", "2026-12-01T10:00:00+05:30"), ev("e", "2027-01-01T10:00:00+05:30")];
  const s = eventStats(feed, past, Date.parse("2026-12-10T00:00:00Z"));
  assert.equal(s.upcoming, 1);
  assert.equal(s.hosted, 3); // a, c, and d (ended)
  assert.equal(s.total, 4);
  assert.equal(s.rsvps, 100);
  assert.deepEqual(s.series.map((x) => x.n), [40, 60, 0]);
  // upcoming RSVPs count only when every upcoming page was read
  assert.equal(eventStats(feed, past, Date.parse("2026-12-10T00:00:00Z"), [12]).rsvps, 112);
  assert.equal(eventStats(feed, past, Date.parse("2026-12-10T00:00:00Z"), [undefined]).rsvps, 100);
});

test("goingFrom reads the going count from a Meetup event page", () => {
  assert.equal(goingFrom('x"goingCount":{"__typename":"RsvpConnection","totalCount":29},"w"'), 29);
  assert.equal(goingFrom("<html></html>"), undefined);
});

test("an ended feed event already in the past list is matched by its Meetup ID, whatever its title", () => {
  const again = { ...past[0], id: "feed", title: `\u{1F680} ${past[0].title}` };
  assert.equal(splitEvents([again], past, Date.parse("2027-01-01T00:00:00+05:30")).past.length, past.length);
});
