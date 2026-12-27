import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bodyParagraphs, filterLearnings, joinProgress, learningFacets, linkKind, longDate, newestFirst,
  parseAnnouncements, parseLearnings, parseProgress, parseRanking, progressSummary,
} from "./member-pages.ts";

const ann = (o: Record<string, unknown>) => ({ id: "a", title: "Hello", body: "Body", is_published: true, created_at: "2026-12-01T10:00:00Z", ...o });

test("announcements: published, complete rows only; bad links dropped, good ones kept", () => {
  assert.deepEqual(parseAnnouncements(null), []);
  assert.deepEqual(parseAnnouncements({}), []);
  const rows = parseAnnouncements([
    ann({ id: "1", link: "https://example.org/x" }),
    ann({ id: "2", link: "javascript:alert(1)" }),
    ann({ id: "3", link: "/events" }),
    ann({ id: "4", link: "//evil.example" }),
    ann({ id: "5", is_published: false }),
    ann({ id: "6", title: "  " }),
    ann({ id: "" }),
    "junk", null,
  ]);
  assert.deepEqual(rows.map((r) => [r.id, r.link]), [["1", "https://example.org/x"], ["2", null], ["3", "/events"], ["4", null]]);
  assert.equal(rows[0].is_pinned, false);
  assert.equal(rows[0].published_at, null);
});

test("announcements: newest first by date, ignoring pins", () => {
  const rows = parseAnnouncements([
    ann({ id: "old", is_pinned: true, published_at: "2026-11-01T00:00:00Z" }),
    ann({ id: "new", published_at: "2026-12-20T00:00:00Z" }),
    ann({ id: "mid", created_at: "2026-12-05T00:00:00Z" }),
  ]);
  assert.deepEqual(newestFirst(rows).map((r) => r.id), ["new", "mid", "old"]);
});

test("body: blank lines make paragraphs, single line breaks stay, no HTML involved", () => {
  assert.deepEqual(bodyParagraphs("One\r\nline two\n\n\n  Two  \n\n"), [["One", "line two"], ["Two"]]);
  assert.deepEqual(bodyParagraphs("<b>hi</b>"), [["<b>hi</b>"]]);
  assert.deepEqual(bodyParagraphs("   "), []);
});

test("dates and links", () => {
  assert.equal(longDate("2026-12-25T20:00:00Z"), "26 December 2026");
  assert.equal(longDate("nope"), "");
  assert.equal(linkKind(null), null);
  assert.equal(linkKind("/events"), "internal");
  assert.equal(linkKind("https://x.org"), "external");
});

const learning = (o: Record<string, unknown>) => ({ id: "l", title: "Course", url: "https://skillbuilder.aws/x", is_published: true, sort_order: 0, ...o });

test("learnings: published with an allowed https link, sorted by sort_order then title", () => {
  assert.deepEqual(parseLearnings("x"), []);
  const rows = parseLearnings([
    learning({ id: "b", title: "Beta", sort_order: 2, level: "advanced", topic: " MLOps " }),
    learning({ id: "a", title: "Alpha", sort_order: 2, level: "expert" }),
    learning({ id: "z", title: "Zed", sort_order: 1, summary: "  " }),
    learning({ id: "bad", url: "https://evil.example/x" }),
    learning({ id: "http", url: "http://skillbuilder.aws/x" }),
    learning({ id: "draft", is_published: false }),
  ]);
  assert.deepEqual(rows.map((r) => r.id), ["z", "a", "b"]);
  assert.equal(rows[1].level, null);
  assert.equal(rows[2].topic, "MLOps");
  assert.equal(rows[0].summary, null);
});

test("progress: read defensively and joined", () => {
  const p = parseProgress([{ learning_id: "a", status: "done" }, { learning_id: "b", status: "started" }, { learning_id: "c", status: "weird" }, { status: "done" }, null]);
  assert.deepEqual(p, { a: "done", b: "started" });
  assert.deepEqual(parseProgress({ nope: 1 }), {});
  const items = joinProgress(parseLearnings([learning({ id: "a", title: "A" }), learning({ id: "b", title: "B" }), learning({ id: "c", title: "C" })]), p);
  assert.deepEqual(items.map((i) => i.progress), ["done", "started", "none"]);
  assert.deepEqual(progressSummary(items), { total: 3, done: 1, started: 1, notYet: 1 });
});

test("facets and filters", () => {
  const items = parseLearnings([
    learning({ id: "1", title: "A", topic: "Generative AI", level: "beginner" }),
    learning({ id: "2", title: "B", topic: "generative ai", level: "advanced" }),
    learning({ id: "3", title: "C", topic: "MLOps" }),
  ]);
  assert.deepEqual(learningFacets(items), { topics: ["Generative AI", "MLOps"], levels: ["beginner", "advanced"] });
  assert.deepEqual(filterLearnings(items, "Generative AI", null).map((i) => i.id), ["1", "2"]);
  assert.deepEqual(filterLearnings(items, "generative ai", "advanced").map((i) => i.id), ["2"]);
  assert.deepEqual(filterLearnings(items, null, null).length, 3);
});

test("ranking: well-formed rows only, by place, at most 100", () => {
  assert.deepEqual(parseRanking(undefined), []);
  assert.deepEqual(parseRanking([{ place: 2, username: "b", points: 5 }, { place: 1, username: "a", points: 9 }, { place: 3, username: "", points: 1 }, { place: "4", username: "d", points: 1 }, { place: 0, username: "z", points: 1 }]),
    [{ place: 1, username: "a", points: 9 }, { place: 2, username: "b", points: 5 }]);
  assert.equal(parseRanking(Array.from({ length: 150 }, (_, i) => ({ place: i + 1, username: `u${i}`, points: 1 }))).length, 100);
});
