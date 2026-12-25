import { test } from "node:test";
import assert from "node:assert/strict";
import { phaseOf, placeName, when3 } from "./events-v2.ts";

test("placeName keeps the venue and city, drops the address, state and country", () => {
  assert.equal(placeName({ online: true, location: "Online" }), "Online");
  assert.equal(placeName({ online: false, location: "Queen's University Belfast, GIFT City Campus, Gandhinagar" }), "Queen's University Belfast, GIFT City Campus, Gandhinagar");
  assert.equal(placeName({ online: false, location: "Four Points by Sheraton (Opp. Ashram Rd), Ahmedabad, GJ, in" }), "Four Points by Sheraton, Ahmedabad");
});

test("phaseOf: soon before the start, live until the end (two hours without one), then ended", () => {
  const e = { startsAt: "2027-01-16T19:00:00+05:30" };
  const start = Date.parse(e.startsAt);
  assert.equal(phaseOf(e, start - 1), "soon");
  assert.equal(phaseOf(e, start), "live");
  assert.equal(phaseOf(e, start + 2 * 3_600_000 - 1), "live");
  assert.equal(phaseOf(e, start + 2 * 3_600_000), "ended");
  assert.equal(phaseOf({ ...e, endsAt: "2027-01-16T19:30:00+05:30" }, start + 31 * 60_000), "ended");
});

test("when3 writes three-letter months (en-IN says Sept)", () => {
  const w = when3("2026-09-05T18:00:00+05:30");
  assert.equal(w.mon, "Sep");
  assert.equal(w.MON, "SEP");
  assert.equal(w.dnum, "5");
});
