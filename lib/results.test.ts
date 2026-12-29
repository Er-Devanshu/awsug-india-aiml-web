import { test } from "node:test";
import assert from "node:assert/strict";
import { filterKind, groupByKind, kindsOf, MAX_PLACINGS, parseMyResults, parsePublishedResults, publicName, SAMPLE_MY_RESULTS, SAMPLE_RESULTS, sortResults } from "./results.ts";

const row = (o: Record<string, unknown> = {}) => ({ id: "r1", kind: "quiz", kind_label: "Quiz", kind_plural: "Quizzes", title: "Sample quiz: one", held_on: "2026-12-01", published_on: "2026-12-03", taking_part: 10, placings: [], ...o });

test("not an array: null, so the section stays hidden", () => {
  assert.equal(parsePublishedResults(null), null);
  assert.equal(parsePublishedResults({ error: "missing" }), null);
  assert.deepEqual(parsePublishedResults([]), []);
});

test("bad rows are dropped; labels fall back to the kind", () => {
  const r = parsePublishedResults([row(), row({ id: "" }), row({ id: "r2", held_on: "soon" }), row({ id: "r3", kind: "poll", kind_label: "", kind_plural: "" })])!;
  assert.deepEqual(r.map((x) => x.id).sort(), ["r1", "r3"]);
  assert.equal(r.length, 2);
  const poll = r.find((x) => x.kind === "poll")!;
  assert.equal(poll.kindLabel, "Poll"); assert.equal(poll.kindPlural, "Poll");
});

test("placings: sorted, capped, hidden names become 'A member', is_me kept", () => {
  const placings = Array.from({ length: 14 }, (_, i) => ({ place: 14 - i, username: i % 2 ? `m_${i}` : null, is_me: i === 10 }));
  const [r] = parsePublishedResults([row({ placings })])!;
  assert.equal(r.placings.length, MAX_PLACINGS);
  assert.deepEqual(r.placings.map((p) => p.place), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(publicName({ place: 1, username: null, isMe: false }), "A member");
  assert.equal(r.placings.filter((p) => p.isMe).length, 1);
});

test("sorted newest published first", () => {
  const s = sortResults([{ publishedOn: "2026-11-01", heldOn: "2026-10-30", title: "b" }, { publishedOn: "2026-12-01", heldOn: "2026-11-30", title: "a" }]);
  assert.equal(s[0].title, "a");
});

test("kinds come from data, in order of their newest result; groups match", () => {
  const rows = parsePublishedResults([row(), row({ id: "c", kind: "challenge", kind_label: "Challenge", kind_plural: "Challenges", published_on: "2026-12-09" }), row({ id: "h", kind: "hackathon", kind_label: "Hackathon", kind_plural: "Hackathons", published_on: "2026-11-01" })])!;
  assert.deepEqual(kindsOf(rows).map((k) => k.plural), ["Challenges", "Quizzes", "Hackathons"]);
  assert.deepEqual(groupByKind(rows).map((g) => g.items.length), [1, 1, 1]);
  assert.equal(filterKind(rows, "quiz").length, 1); assert.equal(filterKind(rows, null).length, 3);
});

test("my results: not an array → null; published flag kept; newest first", () => {
  assert.equal(parseMyResults(undefined), null);
  const m = parseMyResults([{ id: "a", kind: "quiz", title: "Sample quiz: a", held_on: "2026-12-01", place: 2, taking_part: 9, published: false }, { id: "b", kind: "challenge", title: "Sample challenge: b", held_on: "2026-12-05", published: true }])!;
  assert.deepEqual(m.map((x) => [x.id, x.published, x.place]), [["b", true, null], ["a", false, 2]]);
});

test("samples say they are samples", () => {
  assert.ok(SAMPLE_RESULTS.every((r) => r.title.startsWith("Sample ")));
  assert.ok(SAMPLE_RESULTS.every((r) => r.placings.every((p) => p.username === null || p.username.startsWith("sample_member_"))));
  assert.ok(SAMPLE_MY_RESULTS.some((r) => !r.published));
  assert.deepEqual(kindsOf(SAMPLE_RESULTS).map((k) => k.kind), ["quiz", "swag", "challenge"]);
});
