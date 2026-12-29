import { test } from "node:test";
import assert from "node:assert/strict";
import { fmt, isEmpty, levelProgress, MAX_LEVEL, parseDashboard, placeText, previewAllowed, profileSteps, pts, SAMPLE, shortDate } from "./dashboard.ts";
import { completeness, profileDetails } from "./profile.ts";

test("parseDashboard(null) is the full zero state, never a crash", () => {
  for (const raw of [null, undefined, 42, "x", [], {}]) {
    const d = parseDashboard(raw);
    assert.equal(d.overall.points, 0);
    assert.equal(d.overall.level, 1);
    assert.equal(d.overall.next_level_at, null);
    assert.equal(d.points_last_30_days, 0);
    assert.deepEqual(d.counts, { quizzes: 0, challenges: 0, blogs: 0 });
    assert.deepEqual(d.periods, []);
    assert.equal(d.streak, null);
    assert.equal(d.ranking_status, "no_points");
    assert.deepEqual(d.ranking_overall, { my_place: null, ranked_members: 0, top: [], near: [] });
    assert.deepEqual(d.learning, { published: 0, started: 0, done: 0, next: [] });
    assert.deepEqual(d.recent, []);
    assert.equal(isEmpty(d), true);
  }
});

test("parseDashboard turns wrong types into zeros and empty strings", () => {
  const d = parseDashboard({
    overall: { points: "12", level: -3, level_starts_at: NaN, next_level_at: "100" },
    points_last_30_days: Infinity,
    counts: "lots",
    periods: [{ starts_on: 5, quiz: "1", challenge: null, blog: 2, active: "yes" }],
    streak: { current: "3", best: 2, done_this_period: 1, period_ends_on: null },
    learning: { published: 3, next: [{ id: 7, title: "T", url: "u", topic: "", level: "Beginner", started: "true" }] },
    recent: [{ source: 1, title: null, points: "5", at: 0 }],
  });
  assert.deepEqual(d.overall, { points: 0, level: 1, level_starts_at: 0, next_level_at: null });
  assert.equal(d.points_last_30_days, 0);
  assert.deepEqual(d.counts, { quizzes: 0, challenges: 0, blogs: 0 });
  assert.deepEqual(d.periods, [{ starts_on: "", quiz: 0, challenge: 0, blog: 2, active: false }]);
  assert.deepEqual(d.streak, { current: 0, best: 2, done_this_period: false, period_ends_on: "" });
  assert.deepEqual(d.learning.next, [{ id: "", title: "T", url: "u", topic: null, level: "Beginner", started: false }]);
  assert.deepEqual(d.recent, [{ source: "", title: "", points: 0, at: "" }]);
});

test("parseDashboard keeps the last 12 periods, top 10 ranks, 3 next learnings and 8 recent", () => {
  const d = parseDashboard({
    periods: Array.from({ length: 15 }, (_, i) => ({ starts_on: `p${i}`, quiz: i, challenge: 0, blog: 0, active: true })),
    ranking_overall: { my_place: 3, ranked_members: 40, top: Array.from({ length: 14 }, (_, i) => ({ place: i + 1, username: `u${i}`, points: 1, is_me: i === 2 })) },
    learning: { next: Array.from({ length: 6 }, (_, i) => ({ id: `l${i}`, title: "t", url: "u" })) },
    recent: Array.from({ length: 20 }, () => ({ source: "quiz", title: "q", points: 1, at: "2026-12-01" })),
  });
  assert.equal(d.periods.length, 12);
  assert.equal(d.periods[0].starts_on, "p3");
  assert.equal(d.periods[11].starts_on, "p14");
  assert.equal(d.ranking_overall.top.length, 10);
  assert.equal(d.ranking_overall.top[2].is_me, true);
  assert.equal(d.ranking_overall.my_place, 3);
  assert.equal(d.learning.next.length, 3);
  assert.equal(d.recent.length, 8);
});

test("every ranking status passes through; anything else becomes no_points", () => {
  for (const s of ["ranked", "no_points", "hidden", "team"]) assert.equal(parseDashboard({ ranking_status: s }).ranking_status, s);
  for (const s of ["RANKED", "banned", "under_18", "", null, 3]) assert.equal(parseDashboard({ ranking_status: s }).ranking_status, "no_points");
});

test("fmt uses Indian grouping; pts says point or points", () => {
  assert.equal(fmt(0), "0");
  assert.equal(fmt(12450), "12,450");
  assert.equal(fmt(123456), "1,23,456");
  assert.equal(fmt(99.6), "100");
  assert.equal(pts(1), "1 point");
  assert.equal(pts(-1), "-1 point");
  assert.equal(pts(0), "0 points");
  assert.equal(pts(2), "2 points");
  assert.equal(pts(12450), "12,450 points");
});

test("levelProgress: mid-level, exact boundary and the top level", () => {
  assert.deepEqual(levelProgress({ points: 80, level: 1, level_starts_at: 0, next_level_at: 100 }), { pct: 0.8, text: "20 more points to level 2" });
  assert.deepEqual(levelProgress({ points: 99, level: 1, level_starts_at: 0, next_level_at: 100 }), { pct: 0.99, text: "1 more point to level 2" });
  assert.deepEqual(levelProgress({ points: 100, level: 2, level_starts_at: 100, next_level_at: 300 }), { pct: 0, text: "200 more points to level 3" });
  assert.deepEqual(levelProgress({ points: 0, level: 1, level_starts_at: 0, next_level_at: 100 }), { pct: 0, text: "100 more points to level 2" });
  const top = levelProgress({ points: 9000, level: MAX_LEVEL, level_starts_at: 5000, next_level_at: null });
  assert.equal(top.pct, 1);
  assert.equal(top.text, "Level 5, the highest level");
  assert.deepEqual(levelProgress({ points: 0, level: 1, level_starts_at: 0, next_level_at: null }), { pct: 0, text: "Your first points start you on the way to level 2" }); // no threshold sent (e.g. nothing loaded): never "highest level"
});

test("placeText", () => {
  assert.equal(placeText({ my_place: 4, ranked_members: 57, top: [], near: [] }), "4 of 57");
  assert.equal(placeText({ my_place: 1200, ranked_members: 123456, top: [], near: [] }), "1,200 of 1,23,456");
  assert.equal(placeText({ my_place: null, ranked_members: 57, top: [], near: [] }), null);
});

test("shortDate shows the day in India time", () => {
  assert.equal(shortDate("2026-12-02"), "2 Dec");
  assert.equal(shortDate("2026-12-22T10:00:00+05:30"), "22 Dec");
  assert.equal(shortDate("2026-12-01T20:00:00Z"), "2 Dec"); // 1:30 am on 2 Dec in India
  assert.equal(shortDate("not a date"), "");
  assert.equal(shortDate(""), "");
});

test("isEmpty only for a member with nothing at all", () => {
  const zero = parseDashboard(null);
  assert.equal(isEmpty(zero), true);
  assert.equal(isEmpty(SAMPLE), false);
  assert.equal(isEmpty({ ...zero, overall: { ...zero.overall, points: 10 } }), false);
  assert.equal(isEmpty({ ...zero, learning: { ...zero.learning, started: 1 } }), false);
  assert.equal(isEmpty({ ...zero, learning: { ...zero.learning, done: 1 } }), false);
  assert.equal(isEmpty({ ...zero, recent: [{ source: "quiz", title: "q", points: 0, at: "" }] }), false);
});

test("previewAllowed: on in development or with LOCAL_PREVIEW=true, off in production", () => {
  assert.equal(previewAllowed({ NODE_ENV: "development" }), true);
  assert.equal(previewAllowed({ NODE_ENV: "production" }), false);
  assert.equal(previewAllowed({ NODE_ENV: "test" }), false);
  assert.equal(previewAllowed({}), false);
  assert.equal(previewAllowed({ NODE_ENV: "production", LOCAL_PREVIEW: "true" }), true);
  assert.equal(previewAllowed({ NODE_ENV: "production", LOCAL_PREVIEW: "1" }), false);
  assert.equal(previewAllowed({ NODE_ENV: "production", DASHBOARD_PREVIEW: "1" }), false);
  assert.equal(previewAllowed({ NODE_ENV: "production", LOCAL_PREVIEW: "true", VERCEL: "1" }), false);
  assert.equal(previewAllowed({ NODE_ENV: "development", VERCEL: "1" }), false);
});

test("the dashboard's details left and the profile's count use the same six details, photo included", () => {
  const cases = [
    { city: null, occupation: null, aws_experience: null, topics: null, linkedin_url: null, avatar_url: null },
    { city: "Pune", occupation: "student", aws_experience: null, topics: ["Agents"], linkedin_url: null, avatar_url: "https://x/y.png" },
    { city: " ", occupation: "other", aws_experience: "some", topics: [], linkedin_url: "https://www.linkedin.com/in/a", avatar_url: null },
    { city: "Delhi", occupation: "professional", aws_experience: "new", topics: ["MLOps"], linkedin_url: "https://www.linkedin.com/in/b", avatar_url: "https://x/z.png" },
  ];
  for (const c of cases) {
    const { filled, total } = completeness(c);
    const left = profileSteps(c);
    assert.equal(total, 6);
    assert.equal(left.length, total - filled);
    assert.deepEqual(left.map((s) => s.key), profileDetails(c).filter((d) => !d.done).map((d) => d.key));
  }
  assert.ok(profileSteps(cases[2]).some((s) => s.key === "avatar_url"), "a missing photo counts as a detail left");
  assert.deepEqual(profileSteps(cases[3]), []);
});

test("own results: hidden while my_dashboard has no results field, empty for team accounts", () => {
  assert.equal(parseDashboard({}).results, null);
  const r = parseDashboard({ results: [{ id: "a", kind: "quiz", title: "Sample quiz: a", held_on: "2026-12-01", place: 2, taking_part: 9, published: false }] }).results!;
  assert.equal(r.length, 1); assert.equal(r[0].published, false);
  assert.deepEqual(parseDashboard({ ranking_status: "team", results: [{ id: "a", kind: "quiz", title: "x", held_on: "2026-12-01" }] }).results, []);
});
