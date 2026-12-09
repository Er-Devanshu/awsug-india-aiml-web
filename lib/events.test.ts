import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseIcs } from "./meetup.ts";
import { fromMeetup, fromPast, splitEvents, summarise, topicsFor } from "./events.ts";
import { pastEvents } from "./past-events.ts";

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

import { meetupEventId, ogImageFrom } from "./event-images.ts";

test("event images: Meetup IDs and og:image from Meetup's image host only", () => {
  assert.equal(meetupEventId("https://www.meetup.com/awsaimlindia/events/317367143/"), "317367143");
  assert.equal(meetupEventId("https://www.meetup.com/awsaimlindia/events/?type=past"), undefined);
  assert.equal(ogImageFrom('<meta property="og:image" content="https://secure.meetupstatic.com/photos/event/3/4/1/d/600_537073341.jpeg" data-next-head=""/>'), "https://secure.meetupstatic.com/photos/event/3/4/1/d/600_537073341.jpeg");
  assert.equal(ogImageFrom('<meta property="og:image" content="https://evil.example/x.jpg">'), undefined);
  assert.equal(ogImageFrom("<html></html>"), undefined);
});
