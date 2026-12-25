import { test } from "node:test";
import assert from "node:assert/strict";
import { deckCards } from "./deck.ts";
import type { EventItem } from "./events.ts";

const ev = (id: string, startsAt: string, extra: Partial<EventItem> = {}): EventItem => ({
  id, title: `T${id}`, startsAt, online: true, location: "Online", url: `https://www.meetup.com/awsaimlindia/events/${id}/`,
  summary: "", topics: [], image: `/images/events/${id}.jpg`, ...extra,
} as EventItem);

test("upcoming first (soonest first), then held (newest first); cancelled and bannerless left out", () => {
  const up = [ev("3", "2027-02-06T10:30:00+05:30"), ev("1", "2027-01-16T19:00:00+05:30"), ev("2", "2027-01-31T18:30:00+05:30", { image: undefined })];
  const past = [ev("10", "2026-09-19T18:00:00+05:30"), ev("11", "2026-12-18T19:00:00+05:30"), ev("12", "2026-10-24T10:00:00+05:30", { cancelled: true })];
  assert.deepEqual(deckCards(up, past).map((c) => c.id), ["1", "3", "11", "10"]);
});

test("known banners use Meetup's full-resolution file with the local copy as fallback, and the strip is trimmed", () => {
  const [c] = deckCards([], [ev("316381111", "2026-11-29T17:00:00+05:30")]);
  assert.match(c.src, /^https:\/\/secure\.meetupstatic\.com\/photos\/event\/.+highres_/);
  assert.equal(c.fallback, "/images/events/316381111.jpg");
  assert.ok(c.trim && c.trim > 1);
});

test("an event listed twice appears once", () => {
  const e = ev("5", "2026-12-01T18:30:00+05:30");
  assert.equal(deckCards([e], [e]).length, 1);
});
