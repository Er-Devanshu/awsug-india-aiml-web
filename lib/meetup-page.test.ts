import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cleanTitle, communityFrom, mergePast, pastEventsFrom } from "./meetup-page.ts";
import { pastEvents } from "./past-events.ts";

const fixture = (f: string) => readFileSync(new URL(`./fixtures/${f}`, import.meta.url), "utf8");

test("members and rating come from the group page stats, rating to one decimal", () => {
  assert.deepEqual(communityFrom(fixture("meetup-group.html")), { members: 3121, rating: 4.6, ratings: 83 });
  assert.equal(communityFrom("<html>nothing here</html>"), undefined);
});

test("past events come from the Past events page, newest first, with venue, RSVPs and status", () => {
  const list = pastEventsFrom(fixture("meetup-past.html"))!;
  assert.equal(list.length, 10);
  assert.ok(list.every((e, i) => i === 0 || Date.parse(list[i - 1].startsAt) >= Date.parse(e.startsAt)));
  const carnival = list.find((e) => e.url.includes("316894184"))!;
  assert.equal(carnival.title, "AWS Community Carnival");
  assert.equal(carnival.online, false);
  assert.match(carnival.location, /Four Points by Sheraton Ahmedabad/);
  assert.equal(carnival.attendees, 95);
  assert.equal(list.find((e) => e.url.includes("316429773"))!.cancelled, true);
  assert.equal(list.find((e) => e.url.includes("316513904"))!.location, "Online");
  assert.equal(pastEventsFrom("<html></html>"), undefined);
});

test("titles lose emoji and flags", () => {
  assert.equal(cleanTitle("\u{1F1EE}\u{1F1F3} Independence Day Special"), "Independence Day Special");
  assert.equal(cleanTitle("AWS Community Carnival \u{1F389}"), "AWS Community Carnival");
});

test("merge: Meetup wins, hand-only extras and events are kept, no live data falls back to the hand list", () => {
  const hand = [
    { ...pastEvents[0], recording: "https://example.org/rec", attendees: 1 },
    { title: "Old one", startsAt: "2025-01-01T10:00:00+05:30", online: true, location: "Online", url: "https://www.meetup.com/awsaimlindia/events/1/" },
  ];
  const live = pastEventsFrom(fixture("meetup-past.html"))!;
  const merged = mergePast(live, hand);
  assert.equal(merged.length, 11);
  const first = merged.find((e) => e.url === pastEvents[0].url)!;
  assert.equal(first.recording, "https://example.org/rec");
  assert.notEqual(first.attendees, 1);
  assert.equal(merged.at(-1)!.title, "Old one");
  assert.deepEqual(mergePast(undefined, hand), hand);
});

test("members and rating are found whatever order Meetup writes the keys in", () => {
  const html = '"memberCounts":{"all":3199,"__typename":"GroupMemberCounts"} "eventRatings":{"total":83,"average":4.57}';
  assert.deepEqual(communityFrom(html), { members: 3199, rating: 4.6, ratings: 83 });
});
