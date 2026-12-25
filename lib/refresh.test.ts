import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { REFRESH, meetupPaused, noteMeetupStatus, readMeetup, resetMeetupPause } from "./refresh.ts";

const realFetch = globalThis.fetch;
function mockFetch(fn: () => Promise<Response>): { calls: () => number; restore: () => void } {
  let n = 0;
  globalThis.fetch = (async () => {
    n++;
    return fn();
  }) as typeof fetch;
  return { calls: () => n, restore: () => (globalThis.fetch = realFetch) };
}

test("events refresh every 10 minutes, details every hour", () => {
  assert.equal(REFRESH.events, 600);
  assert.equal(REFRESH.details, 3600);
  assert.ok(REFRESH.backoff >= REFRESH.events);
});

test("Home and /events revalidate as often as the event data", () => {
  for (const page of ["../app/page.tsx", "../app/events/page.tsx"]) {
    const src = readFileSync(new URL(page, import.meta.url), "utf8");
    const n = Number(/export const revalidate = (\d+)/.exec(src)?.[1]);
    assert.equal(n, REFRESH.events, page);
  }
});

test("a 429 or 5xx pauses reads; a 404 does not", () => {
  resetMeetupPause();
  const now = 1_000_000;
  noteMeetupStatus(404, null, now);
  assert.equal(meetupPaused(now), false);
  noteMeetupStatus(429, null, now);
  assert.equal(meetupPaused(now + 1000), true);
  assert.equal(meetupPaused(now + REFRESH.backoff * 1000 + 1), false);
  resetMeetupPause();
  noteMeetupStatus(503, "3600", now);
  assert.equal(meetupPaused(now + 3000 * 1000), true, "Retry-After longer than the backoff wins");
  resetMeetupPause();
});

test("overlapping reads of one URL share a single request", async () => {
  resetMeetupPause();
  const m = mockFetch(async () => new Response("BEGIN:VCALENDAR"));
  try {
    const [a, b] = await Promise.all([readMeetup("https://example.test/a", 600, "text/calendar"), readMeetup("https://example.test/a", 600, "text/calendar")]);
    assert.equal(a, "BEGIN:VCALENDAR");
    assert.equal(b, a);
    assert.equal(m.calls(), 1);
  } finally {
    m.restore();
  }
});

test("after a 429 the next read is skipped and returns undefined", async () => {
  resetMeetupPause();
  const m = mockFetch(async () => new Response("slow down", { status: 429 }));
  const warn = console.warn;
  console.warn = () => {};
  try {
    assert.equal(await readMeetup("https://example.test/b", 600, "text/html"), undefined);
    assert.equal(await readMeetup("https://example.test/b", 600, "text/html"), undefined);
    assert.equal(m.calls(), 1, "the second read never reached Meetup");
  } finally {
    console.warn = warn;
    m.restore();
    resetMeetupPause();
  }
});
