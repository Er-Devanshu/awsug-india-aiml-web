import { test } from "node:test";
import assert from "node:assert/strict";
import { ACCESS, learningUse, monthlyJoins, todoItems } from "./team.ts";

const sec = (slug: string, label: string, on: boolean, content: boolean, ready = true) => ({ slug, label, is_open: on && content, is_switched_on: on, has_content: content, is_ready: ready });

test("monthlyJoins: 12 months ending this month, India time, oldest first", () => {
  const now = Date.parse("2026-12-27T10:00:00Z");
  const m = monthlyJoins(["2026-12-01T00:00:00Z", "2026-11-30T20:00:00Z", "2026-01-15T00:00:00Z", "2025-12-31T10:00:00Z", "bad"], now);
  assert.equal(m.length, 12);
  assert.equal(m[0].key, "2026-01");
  assert.equal(m[11].key, "2026-12");
  assert.equal(m[11].count, 2); // 30 Nov 20:00 UTC is 1 Dec in India
  assert.equal(m[0].count, 1);  // Dec 2025 falls outside the window
});

test("todoItems: drafts, sections on but empty, sections with items but off; nothing when in order", () => {
  assert.deepEqual(todoItems({ announcementDrafts: 0, learningDrafts: 0, sections: [sec("announcements", "Announcements", true, true)] }), []);
  const t = todoItems({ announcementDrafts: 1, learningDrafts: 2, sections: [sec("learnings", "Learnings", true, false), sec("ranking", "Ranking", false, true), sec("quizzes", "Quizzes", true, false, false)] });
  assert.deepEqual(t.map((x) => x.key), ["ann-drafts", "learn-drafts", "empty-learnings", "off-ranking"]);
  assert.match(t[0].text, /^1 announcement is/);
  assert.match(t[1].text, /^2 learning picks are/);
});

test("learningUse: counts everyone's progress, but only when the rows aren't just the viewer's own", () => {
  assert.equal(learningUse([{ user_id: "me", status: "done" }], "me"), null);
  assert.deepEqual(learningUse([{ user_id: "me", status: "done" }, { user_id: "a", status: "started" }, { user_id: "a", status: "done" }], "me"), { started: 1, done: 2, people: 2 });
  assert.equal(learningUse(null, "me"), null);
});

test("access table: Super admin can do the most, nobody changes another's profile", () => {
  const count = (r: string) => ACCESS.filter((a) => (a.who as string[]).includes(r)).length;
  assert.ok(count("super_admin") > count("leader") && count("leader") > count("admin") && count("admin") > count("member"));
  assert.deepEqual(ACCESS.at(-1)!.who, []);
});
