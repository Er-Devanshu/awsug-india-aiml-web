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

test("whereLabel marks in-person events and keeps online ones as Meetup gives them (sample data)", async () => {
  const { whereLabel } = await import("./events-v2.ts");
  assert.equal(whereLabel({ online: true, location: "Online" }), "Online");
  assert.equal(whereLabel({ online: false, location: "Sample Hall (12 Sample Rd), Sampletown, XX, in" }), "In person · Sample Hall, Sampletown");
  assert.equal(whereLabel({ online: false, location: "In person" }), "In person");
});

test("eventsSchema follows each event's attendance mode (sample data)", async () => {
  const { eventsSchema } = await import("./seo.ts");
  const base = { summary: "", topics: [], url: "https://www.meetup.com/example/events/1/", startsAt: "2027-01-01T18:00:00+05:30" };
  const g = eventsSchema([
    { ...base, id: "a", title: "Sample online", online: true, location: "Online" },
    { ...base, id: "b", title: "Sample in person", online: false, location: "Sample Hall, Sampletown" },
  ] as never)["@graph"];
  assert.equal(g[0].eventAttendanceMode, "https://schema.org/OnlineEventAttendanceMode");
  assert.equal(g[0].location!["@type"], "VirtualLocation");
  assert.equal(g[1].eventAttendanceMode, "https://schema.org/OfflineEventAttendanceMode");
  assert.deepEqual(g[1].location, { "@type": "Place", name: "Sample Hall, Sampletown", address: "Sample Hall, Sampletown" });
});

test("structured data: in person with no venue yet is Offline and names no place", async () => {
  const { eventsSchema } = await import("./seo.ts");
  const g = eventsSchema([{ id: "c", title: "Sample", startsAt: "2027-01-30T15:00:00+05:30", online: false, location: "In person", url: "u", summary: "", topics: [] }] as never)["@graph"];
  assert.equal(g[0].eventAttendanceMode, "https://schema.org/OfflineEventAttendanceMode");
  assert.equal(g[0].location, undefined);
});
