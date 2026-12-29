import { test } from "node:test";
import assert from "node:assert/strict";
import { REAL, SAMPLE, challengeDay, challengeState, countdownParts, countdownSentence, pastInOrder } from "./challenges.ts";

test("countdownParts splits the time left and never goes below zero", () => {
  const now = Date.parse("2027-01-01T00:00:00Z");
  assert.deepEqual(countdownParts(now + (2 * 86_400 + 3 * 3600 + 4 * 60 + 5) * 1000, now), { days: 2, hours: 3, minutes: 4, seconds: 5, done: false });
  assert.deepEqual(countdownParts(now - 1000, now), { days: 0, hours: 0, minutes: 0, seconds: 0, done: true });
  assert.equal(countdownParts("2027-01-01T00:00:59Z", now).seconds, 59);
});

test("countdownSentence reads to the minute, with singulars", () => {
  assert.equal(countdownSentence({ days: 1, hours: 0, minutes: 1, seconds: 9, done: false }), "1 day 1 minute left");
  assert.equal(countdownSentence({ days: 0, hours: 0, minutes: 0, seconds: 30, done: false }), "Less than a minute left");
  assert.equal(countdownSentence({ days: 0, hours: 0, minutes: 0, seconds: 0, done: true }), "This challenge has closed");
});

test("challengeState: upcoming, open, closed", () => {
  const c = { opensAt: "2027-01-01T00:00:00Z", closesAt: "2027-01-10T00:00:00Z" };
  assert.equal(challengeState(c, Date.parse("2026-12-31T23:59:59Z")), "upcoming");
  assert.equal(challengeState(c, Date.parse(c.opensAt)), "open");
  assert.equal(challengeState(c, Date.parse(c.closesAt)), "closed");
});

test("pastInOrder: newest first, picked builds lead", () => {
  const s = SAMPLE(Date.parse("2026-12-28T10:00:00Z"));
  const reversed = pastInOrder([...s.past].reverse().map((c) => ({ ...c, results: [...c.results].reverse() })));
  assert.equal(reversed[0].id, s.past[0].id);
  assert.ok(reversed.every((c) => c.results[0].picked));
});

test("REAL is empty and SAMPLE is plainly sample content, open at render time", () => {
  assert.deepEqual(REAL, { current: null, past: [] });
  const now = Date.now();
  const s = SAMPLE(now);
  assert.equal(challengeState(s.current!, now), "open");
  for (const c of s.past) for (const r of c.results) assert.match(r.username, /^sample_/);
  assert.ok(s.past.every((c) => challengeState(c, now) === "closed"));
});

test("challengeDay counts whole days from the open, inside the span", () => {
  const c = { opensAt: "2027-01-01T00:00:00Z", closesAt: "2027-01-15T00:00:00Z" };
  assert.deepEqual(challengeDay(c, Date.parse("2027-01-01T00:00:00Z")), { day: 1, total: 14, fraction: 0 });
  assert.equal(challengeDay(c, Date.parse("2027-01-08T12:00:00Z")).day, 8);
  assert.equal(challengeDay(c, Date.parse("2027-01-08T00:00:00Z")).fraction, 0.5);
  assert.equal(challengeDay(c, Date.parse("2027-02-01T00:00:00Z")).day, 14);
  assert.equal(challengeDay(c, Date.parse("2026-12-01T00:00:00Z")).fraction, 0);
});
