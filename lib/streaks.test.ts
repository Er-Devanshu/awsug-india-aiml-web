import { test } from "node:test";
import assert from "node:assert/strict";
import { dashboardStreakShown, inStreaks, rankingForViewer, streakSwitchShown, ACTIVITIES, BOARD_START, practiceAdd, practiceRun, PRACTICE, PRACTICE_START, PRACTICE_SCRIPT, PRACTICE_EMPTY, currentRun, initialsOf, inARow, parseStreakRanking, placeText, rankStreaks, RECENT, REAL, SAMPLE, SAMPLE_RANKING, streakNote, streakOf, toneOf, TRY_START, weeksOf, YEAR } from "./streaks.ts";

const row = (s: string) => [...s].map((c) => c === "x");

test("nothing marked: no streak", () => {
  assert.deepEqual(streakOf(row("......"), 5), { current: 0, best: 0, alive: false, doneThisPeriod: false, last: null });
});

test("taken part this period: alive, run ends now", () => {
  const s = streakOf(row("..xxx."), 4);
  assert.equal(s.current, 3); assert.equal(s.best, 3); assert.ok(s.alive); assert.ok(s.doneThisPeriod);
});

test("last active is the period before now: still alive, not done this period", () => {
  const s = streakOf(row(".xxx.."), 4);
  assert.equal(s.current, 3); assert.ok(s.alive); assert.equal(s.doneThisPeriod, false);
});

test("a whole period missed: the streak stops, best stays", () => {
  const s = streakOf(row("xxxx.."), 5);
  assert.equal(s.current, 0); assert.equal(s.best, 4); assert.equal(s.alive, false);
});

test("best is the longest run, current the one ending at the last active period", () => {
  const s = streakOf(row("xxxxx.xx"), 7);
  assert.equal(s.current, 2); assert.equal(s.best, 5);
});

test("periods after now are ignored", () => {
  const s = streakOf(row("xx..xxxx"), 2);
  assert.equal(s.current, 2); assert.equal(s.best, 2); assert.equal(s.last, 1);
});

test("currentRun lists the live run, empty once lapsed", () => {
  assert.deepEqual(currentRun(row("x.xxx."), 5), [2, 3, 4]);
  assert.deepEqual(currentRun(row("xxx..."), 5), []);
});

test("notes cover each case", () => {
  assert.match(streakNote(row("...."), 3), /No periods marked/);
  assert.match(streakNote(row("..xx"), 3), /taken part this period.*2 periods/);
  assert.match(streakNote(row(".xx."), 3), /carries on/);
  assert.match(streakNote(row("x..."), 3), /3 periods since.*best of 1 period/);
});

test("board start: ten, a miss, six, now not yet done", () => {
  assert.equal(BOARD_START.active.length, YEAR);
  const s = streakOf(BOARD_START.active, BOARD_START.now);
  assert.deepEqual([s.current, s.best, s.alive, s.doneThisPeriod], [6, 10, true, false]);
});

test("weeksOf", () => assert.equal(weeksOf(1), "weeks 3 and 4"));

test("real content claims nothing is open; sample says it is sample", () => {
  assert.equal(REAL.period, null); assert.equal(REAL.open.length, 0);
  assert.ok(SAMPLE.open.every((a) => a.title.startsWith("Sample")));
});

/* ---------- The streak board ---------- */

const dbRow = (place: number, username: string, current: number, best: number, extra: Record<string, unknown> = {}) =>
  ({ place, username, current_streak: current, best_streak: best, recent: Array(RECENT).fill(true), is_me: false, ...extra });

test("parseStreakRanking: not an array is a failure (null)", () => {
  assert.equal(parseStreakRanking(null), null);
  assert.equal(parseStreakRanking({ rows: [] }), null);
  assert.deepEqual(parseStreakRanking([]), { top: [], me: null });
});

test("parseStreakRanking: keeps the database's places and ties, sorted", () => {
  const r = parseStreakRanking([dbRow(2, "bee", 5, 6), dbRow(1, "ant", 7, 7), dbRow(2, "ape", 5, 6), dbRow(4, "cat", 3, 9)])!;
  assert.deepEqual(r.top.map((x) => [x.place, x.username]), [[1, "ant"], [2, "ape"], [2, "bee"], [4, "cat"]]);
  assert.equal(r.me, null);
});

test("parseStreakRanking: drops rows that don't parse", () => {
  const r = parseStreakRanking([dbRow(1, "ok", 2, 2), dbRow(0, "zero", 2, 2), dbRow(2, " ", 2, 2), dbRow(3, "nostreak", 0, 4),
    { place: 4, username: "text", current_streak: "3", best_streak: 3 }, null, "x"])!;
  assert.deepEqual(r.top.map((x) => x.username), ["ok"]);
});

test("parseStreakRanking: recent is always RECENT long, oldest first; best never below current", () => {
  const r = parseStreakRanking([dbRow(1, "a", 4, 2, { recent: [true, false, true] }), dbRow(2, "b", 1, 1, { recent: "no" })])!;
  assert.equal(r.top[0].recent.length, RECENT);
  assert.deepEqual(r.top[0].recent.slice(-3), [true, false, true]);
  assert.ok(r.top[0].recent.slice(0, -3).every((v) => v === false));
  assert.equal(r.top[0].best, 4);
  assert.deepEqual(r.top[1].recent, Array(RECENT).fill(false));
});

test("parseStreakRanking: my row outside the top 20 comes back as me; inside, it stays in top", () => {
  const twenty = Array.from({ length: 20 }, (_, i) => dbRow(i + 1, `m${i}`, 30 - i, 30 - i));
  const out = parseStreakRanking([...twenty, dbRow(34, "me", 1, 2, { is_me: true })])!;
  assert.equal(out.top.length, 20); assert.equal(out.me?.place, 34); assert.equal(out.me?.isMe, true);
  const inside = parseStreakRanking([dbRow(1, "me", 3, 3, { is_me: true }), dbRow(2, "x", 2, 2)])!;
  assert.equal(inside.me, null); assert.equal(inside.top[0].isMe, true);
});

test("rankStreaks: current, then best, then username; equal streaks share a place", () => {
  const r = rankStreaks([
    { username: "d", current: 2, best: 9 }, { username: "b", current: 5, best: 6 }, { username: "a", current: 5, best: 6 },
    { username: "c", current: 7, best: 7 }, { username: "e", current: 2, best: 9 }, { username: "f", current: 2, best: 3 },
  ]);
  assert.deepEqual(r.map((x) => `${x.place}${x.username}`), ["1c", "2a", "2b", "4d", "4e", "6f"]);
});

test("placeText, initialsOf, toneOf, inARow", () => {
  assert.deepEqual([1, 2, 3, 4, 11, 12, 13, 21, 22, 34].map(placeText), ["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st", "22nd", "34th"]);
  assert.equal(initialsOf("sample_member_01"), "SM");
  assert.equal(initialsOf("devops"), "DE");
  assert.equal(initialsOf("___"), "?");
  assert.equal(toneOf("abc"), toneOf("abc")); assert.ok(toneOf("abc") >= 0 && toneOf("abc") < 5);
  assert.equal(inARow(6), "6 in a row");
});

test("sample board: 20 sample members, consistent marks, my row outside the top 20", () => {
  const { top, me } = SAMPLE_RANKING;
  assert.equal(top.length, 20);
  assert.ok(top.every((r, i) => r.username === `sample_member_${String(i + 1).padStart(2, "0")}`));
  assert.deepEqual(top.slice(0, 10).map((r) => r.place), [1, 2, 3, 4, 5, 6, 7, 8, 8, 10]); // a full podium, and one tie lower down
  for (const r of [...top, me!]) {
    assert.equal(r.recent.length, RECENT);
    assert.ok(r.best >= r.current);
    // the marks agree with the streak: alive, and the run ending at the last mark is `current` long
    const s = streakOf(r.recent, RECENT - 1);
    assert.ok(s.alive, r.username); assert.equal(s.current, Math.min(r.current, s.last! + 1), r.username); // a run can be longer than the marks
  }
  assert.equal(me!.isMe, true); assert.ok(me!.place > 20); assert.ok(me!.username.startsWith("sample_"));
});

test("try strip starts alive: four in a row, best four, this fortnight not done", () => {
  const s = streakOf(TRY_START.active, TRY_START.now);
  assert.deepEqual([s.current, s.best, s.alive, s.doneThisPeriod], [4, 4, true, false]);
});

test("exactly four activities count, no points", () => {
  assert.deepEqual(ACTIVITIES.map((a) => a.id), ["quiz", "challenge", "write", "read"]);
});

test("practice chain grows, breaks on a missed fortnight, best stays", () => {
  let p = PRACTICE_EMPTY;
  for (let i = 0; i < 3; i++) p = practiceAdd(p, true);
  assert.equal(practiceRun(p), 3); assert.equal(p.best, 3);
  p = practiceAdd(p, false);
  assert.equal(practiceRun(p), 0); assert.equal(p.best, 3);
  p = practiceAdd(p, true);
  assert.equal(practiceRun(p), 1); assert.equal(p.best, 3);
});

test("practice keeps the newest fortnights only, the best survives", () => {
  let p = PRACTICE_EMPTY;
  for (let i = 0; i < 20; i++) p = practiceAdd(p, true);
  assert.equal(p.marks.length, PRACTICE); assert.equal(practiceRun(p), 20); assert.equal(p.best, 20);
  p = practiceAdd(p, false);
  assert.equal(p.best, 20);
});

test("practice start and script", () => {
  assert.equal(practiceRun(PRACTICE_START), 4); assert.equal(PRACTICE_START.best, 6);
  assert.ok(PRACTICE_SCRIPT.every((a) => a === null || ACTIVITIES.some((x) => x.id === a)));
});

for (const role of ["admin", "leader", "super_admin"] as const) {
  test(`${role} accounts are never part of streaks`, () => {
    assert.equal(inStreaks(role), false);
    const r = { top: [{ ...SAMPLE_RANKING.top[0], isMe: true }], me: SAMPLE_RANKING.me };
    const seen = rankingForViewer(r, role)!;
    assert.equal(seen.me, null); assert.ok(seen.top.every((x) => !x.isMe));
    assert.equal(dashboardStreakShown({ role, switchOn: true, rankingStatus: "ranked", hasStreak: true, anyActive: true }), false);
    assert.equal(streakSwitchShown(role), false);
  });
}

test("members are part of streaks; ranking_status team or no streak hides the block, never a zero", () => {
  assert.equal(inStreaks("member"), true); assert.equal(streakSwitchShown("member"), true);
  assert.equal(rankingForViewer(SAMPLE_RANKING, "member"), SAMPLE_RANKING);
  const base = { role: "member" as const, switchOn: true, rankingStatus: "ranked", hasStreak: true, anyActive: true };
  assert.equal(dashboardStreakShown(base), true);
  assert.equal(dashboardStreakShown({ ...base, rankingStatus: "team" }), false);
  assert.equal(dashboardStreakShown({ ...base, hasStreak: false }), false);
  assert.equal(dashboardStreakShown({ ...base, switchOn: false }), false);
});
