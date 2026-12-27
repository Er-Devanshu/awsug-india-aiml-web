import { test } from "node:test";
import assert from "node:assert/strict";
import { AREA_KEYWORDS, sessionCount, sessionLinks } from "./session-links.ts";
import { pastEvents } from "./past-events.ts";

const titles = (r: Record<string, { title: string }[]>, area: string) => r[area].map((l) => l.title);

test("each area links only titles that name its topic, from the real past list", () => {
  const r = sessionLinks([], pastEvents);
  assert.deepEqual(titles(r, "data"), ["Combining S3 Vectors and S3 Annotations to Build an Intelligent Audit System"]);
  assert.deepEqual(titles(r, "gen"), ["The Bedrock Console, End to End: Discover, Build, Assess, Configure", "Generative AI: From Fundamentals to AWS"]);
  assert.deepEqual(titles(r, "agents"), ["AI in Motion: Streaming Intelligence with Agentic AI on AWS", "Independence Day Special: Securing AI Agents on AWS"]);
  // No held session names these topics, so the map shows nothing for them
  assert.deepEqual(r.ml, []);
  assert.deepEqual(r.guard, []);
  assert.deepEqual(r.ops, []);
});

test("cancelled sessions never count, and no area gets more than two links", () => {
  const r = sessionLinks([], pastEvents);
  for (const links of Object.values(r)) assert.ok(links.length <= 2);
  assert.ok(!Object.values(r).flat().some((l) => l.title === "What Is My Agent Actually Doing?"));
});

test("upcoming matches come first and are marked", () => {
  const up = [{ title: "Hands-on with Amazon SageMaker", url: "https://example.test/1", startsAt: "2027-01-10T18:00:00+05:30" }];
  const r = sessionLinks(up, pastEvents);
  assert.deepEqual(r.ml, [{ title: "Hands-on with Amazon SageMaker", url: "https://example.test/1", upcoming: true }]);
  assert.equal(r.gen[0].upcoming, false);
});

test("keywords are strict: loose words do not match", () => {
  for (const t of ["Interoperable Voice AI for Healthcare", "AWS Community Carnival", "Simplifying Cloud Migration", "Data-free fun night"]) {
    for (const [area, re] of Object.entries(AREA_KEYWORDS)) assert.doesNotMatch(t, re, `${area}: ${t}`);
  }
  assert.doesNotMatch("Management basics", AREA_KEYWORDS.agents);
});

test("sessionCount reads real counts", () => {
  assert.equal(sessionCount(pastEvents), `${pastEvents.length} sessions, ${pastEvents.filter((e) => e.cancelled).length} cancelled`);
  assert.equal(sessionCount([{}]), "1 session");
  assert.equal(sessionCount([{}, {}]), "2 sessions");
});
