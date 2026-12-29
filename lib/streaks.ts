/* The Streaks and swag page (/results, preview at /preview/results): the streak rule as pure helpers, the page's content
   and the top-20 streak board.
   The rule is the database's (private.period_of and my_dashboard, which the member dashboard shows through lib/dashboard.ts):
   time is cut into two-week periods; a period counts when you took part in it, which means doing at least one of the
   four ACTIVITIES below (take a quiz, take part in a challenge, write a blog, read a blog; no points, any one is enough); the streak is alive while your last
   active period is the current one or the one before; the current streak is the run of active periods in a row that
   ends at that last one (0 once it has lapsed); the best is the longest run there has been.
   Pure: no React or Supabase imports, so it can be tested with node (lib/streaks.test.ts). */

/**
 * What counts towards a streak: a two-week period counts when a member does at least one of exactly these four.
 * The database function behind the dashboard and public.streak_ranking() (lib/streak-board.ts) must count all four
 * activities, not only quizzes and challenges; the database owner is updating it. Keep this list, the page copy and the
 * database in step. No points: taking part is what counts.
 */
export const ACTIVITIES = [
  { id: "quiz", label: "Take a quiz", short: "Quiz" },
  { id: "challenge", label: "Take part in a challenge", short: "Challenge" },
  { id: "write", label: "Write a blog", short: "Write a blog" },
  { id: "read", label: "Read a blog", short: "Read a blog" },
] as const;
export type ActivityId = (typeof ACTIVITIES)[number]["id"];

/** What a visitor can take part in this period. href is optional: a quiz may have no public page. */
export type StreakActivity = { kind: "quiz" | "challenge" | "blog"; title: string; href?: string };

/** The page's content, shaped so the database can fill it later. */
export type StreaksContent = {
  /** The current two-week period (from private.period_of), or null while streaks have not started. */
  period: { starts_on: string; ends_on: string } | null;
  /** What is open in the current period. Empty: nothing is open, and the page says so. */
  open: StreakActivity[];
};

/** The live page: nothing is open yet. */
export const REAL: StreaksContent = { period: null, open: [] };

/** For /preview/results only. Not real quizzes, challenges or dates. */
export const SAMPLE: StreaksContent = {
  period: { starts_on: "2026-12-21", ends_on: "2027-01-03" },
  open: [
    { kind: "quiz", title: "Sample quiz: vector search basics" },
    { kind: "challenge", title: "Sample challenge: build a small retrieval demo", href: "/preview/challenges" },
  ],
};

/* ---------- The rule ---------- */

export type StreakState = {
  /** Periods in a row, ending at the last active one, while the streak is alive; else 0. */
  current: number;
  /** The longest run of active periods up to now. */
  best: number;
  /** The last active period is now or the one before. */
  alive: boolean;
  /** Took part in the current period (the dashboard's done_this_period). */
  doneThisPeriod: boolean;
  /** Index of the last active period up to now, or null. */
  last: number | null;
};

/** The streak for a row of periods (true = took part) when `now` is the index of the current period.
    Periods after `now` have not happened and are ignored. */
export function streakOf(active: readonly boolean[], now: number): StreakState {
  const end = Math.min(now, active.length - 1);
  let best = 0, run = 0, last: number | null = null;
  for (let i = 0; i <= end; i++) {
    if (active[i]) { run += 1; last = i; best = Math.max(best, run); } else run = 0;
  }
  const alive = last !== null && last >= now - 1;
  let current = 0;
  if (alive && last !== null) for (let i = last; i >= 0 && active[i]; i--) current += 1;
  return { current, best, alive, doneThisPeriod: now >= 0 && now < active.length && !!active[now], last };
}

/** Which periods (indices) make up the live streak, for highlighting. Empty when it has lapsed. */
export function currentRun(active: readonly boolean[], now: number): number[] {
  const s = streakOf(active, now);
  if (!s.alive || s.last === null) return [];
  return Array.from({ length: s.current }, (_, k) => s.last! - s.current + 1 + k);
}

/** "Weeks 3 and 4" for the period at index i (0-based). */
export const weeksOf = (i: number) => `weeks ${i * 2 + 1} and ${i * 2 + 2}`;

/** One plain sentence on where the streak stands, for the try-it board. `now` is 0-based. */
export function streakNote(active: readonly boolean[], now: number): string {
  const s = streakOf(active, now);
  const periods = (n: number) => `${n} ${n === 1 ? "period" : "periods"}`;
  if (s.last === null) return "No periods marked yet. Press one to say you took part then.";
  if (s.doneThisPeriod) return `You've taken part this period, so the streak stands at ${periods(s.current)}.`;
  if (s.alive) return `Nothing yet this period. The streak of ${periods(s.current)} carries on if you take part before it ends, and stops if you don't.`;
  const gap = now - s.last;
  return `${periods(gap)} since you last took part, so the streak has stopped. Your best of ${periods(s.best)} stays, and the next quiz, challenge or blog starts a new one.`;
}

/* ---------- Who is part of streaks ---------- */

/** The account roles (as lib/leaders.ts Role; repeated here so this file stays free of server imports). */
export type AccountRole = "member" | "admin" | "leader" | "super_admin";

/** Only members are part of streaks. Admin, super admin and community leader accounts never are: not on the board,
    no "your place", no streak of their own on the dashboard or profile, and no "show me on the streak board" switch.
    A member who becomes one of those roles drops out everywhere at once. Anywhere the app counts or lists streaks,
    only the member role counts. The database applies the same rule (my_dashboard gives team accounts
    ranking_status "team" and an empty streak; streak_ranking() leaves them out). */
export const inStreaks = (role: AccountRole) => role === "member";

/** The board as a viewer should see it: a team viewer gets no "your place" and no row marked as theirs. */
export function rankingForViewer(r: StreakRanking | null, role: AccountRole | null): StreakRanking | null {
  if (!r || !role || inStreaks(role)) return r;
  return { top: r.top.map((x) => (x.isMe ? { ...x, isMe: false } : x)), me: null };
}

/** Whether the dashboard shows the viewer's streak block. Hidden (never a zero) for team roles and whenever the
    database says "team" or gives no streak; also needs at least one active period and the Streaks switch on. */
export function dashboardStreakShown(a: { role: AccountRole; switchOn: boolean; rankingStatus: string; hasStreak: boolean; anyActive: boolean }): boolean {
  return a.switchOn && inStreaks(a.role) && a.rankingStatus !== "team" && a.hasStreak && a.anyActive;
}

/** Whether the profile offers "Show my username on rankings and the streak board". Members only. */
export const streakSwitchShown = (role: AccountRole) => inStreaks(role);

/* ---------- The practice chain (the scene on /results) ---------- */

/** The practice chain: the last PRACTICE fortnights that have ended, oldest first (true = took part), the run in a row
    at the end (it can be longer than what is shown) and the best run so far, which stays when older fortnights scroll
    out of view. Nothing is saved. */
export type Practice = { marks: boolean[]; run: number; best: number };
export const PRACTICE = 12;

/** The run of fortnights in a row at the end of the chain (0 right after a missed one). */
export const practiceRun = (p: Practice) => p.run;

/** One more fortnight ends: took part in it, or let it pass. Keeps the newest PRACTICE; the best never drops. */
export function practiceAdd(p: Practice, took: boolean): Practice {
  const run = took ? p.run + 1 : 0;
  return { marks: [...p.marks, took].slice(-PRACTICE), run, best: Math.max(p.best, run) };
}

/** An empty chain. */
export const PRACTICE_EMPTY: Practice = { marks: [], run: 0, best: 0 };

/** Where the scene starts (and its still picture): six in a row, one missed, then four. An illustration. */
export const PRACTICE_START: Practice = { marks: [true, true, true, true, true, true, false, true, true, true, true], run: 4, best: 6 };

/** The order the scene plays on its own: which activity lights each fortnight; null lets one pass. */
export const PRACTICE_SCRIPT: (ActivityId | null)[] = ["quiz", "read", "challenge", "write", "read", "quiz", null, "write", "read", "challenge", "quiz", "read", "write", null];

/* ---------- The try-it board ---------- */

/** A year of two-week periods. */
export const YEAR = 26;

/** Where the board starts: a run of ten, one missed period, then six in a row, with the current period not yet done.
    An illustration, not anyone's record. 0-based indices. */
export const BOARD_START = {
  now: 17,
  active: Array.from({ length: YEAR }, (_, i) => (i >= 0 && i <= 9) || (i >= 11 && i <= 16)),
};

/** The smaller try-it strip on /results: the last 12 fortnights, the last one being this one (not done yet).
    Starts with a run of four, a miss, then four in a row. An illustration, not anyone's record. 0-based. */
export const TRY_START = {
  now: 11,
  active: Array.from({ length: 12 }, (_, i) => (i >= 2 && i <= 5) || (i >= 7 && i <= 10)),
};

/* ---------- The streak board (top 20) ---------- */

/** Two-week marks shown per member, oldest first. */
export const RECENT = 12;

/** One row of the board, as public.streak_ranking() returns it (parsed by parseStreakRanking). */
export type StreakRankRow = {
  place: number;
  username: string;
  /** Periods in a row, alive streaks only. */
  current: number;
  best: number;
  /** The last RECENT periods, oldest first; true = took part. */
  recent: boolean[];
  /** The signed-in visitor's own row. */
  isMe: boolean;
};

/** The board: up to 20 places (ties share a place), and the visitor's own row when it sits outside them. */
export type StreakRanking = { top: StreakRankRow[]; me: StreakRankRow | null };

const int = (v: unknown, min: number) => (typeof v === "number" && Number.isInteger(v) && v >= min ? v : null);

/** RECENT booleans, oldest first: a longer list keeps its newest RECENT, a shorter one is padded with "missed" in front. */
function recentOf(v: unknown): boolean[] {
  const a = Array.isArray(v) ? v.map((x) => x === true).slice(-RECENT) : [];
  return [...Array(RECENT - a.length).fill(false), ...a];
}

/**
 * Parses public.streak_ranking(). The database function (callable by visitors) decides who is on it: only members
 * whose streak is alive and who chose to show their username on rankings (profiles.show_on_ranking), never team
 * accounts, at most 20 places plus the caller's own row when it is outside them. The app shows only what it receives.
 * Not an array → null (the page hides the board). Rows that don't parse are dropped.
 */
export function parseStreakRanking(raw: unknown): StreakRanking | null {
  if (!Array.isArray(raw)) return null;
  const rows: StreakRankRow[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const place = int(o.place, 1), current = int(o.current_streak, 1), best = int(o.best_streak, 0);
    const username = typeof o.username === "string" ? o.username.trim() : "";
    if (place === null || current === null || best === null || !username || username.length > 40) continue;
    rows.push({ place, username, current, best: Math.max(best, current), recent: recentOf(o.recent), isMe: o.is_me === true });
  }
  rows.sort((a, b) => a.place - b.place || a.username.localeCompare(b.username));
  const top = rows.filter((r) => r.place <= 20).slice(0, 20);
  const me = top.some((r) => r.isMe) ? null : rows.find((r) => r.isMe && !top.includes(r)) ?? null;
  return { top, me };
}

/**
 * Places for rows the app ranks itself (only SAMPLE; the live board's places come from the database).
 * Longest current streak first, then best, then username; equal current and best share a place (1, 2, 2, 4).
 */
export function rankStreaks<T extends { username: string; current: number; best: number }>(rows: readonly T[]): (T & { place: number })[] {
  const sorted = [...rows].sort((a, b) => b.current - a.current || b.best - a.best || a.username.localeCompare(b.username));
  return sorted.map((r, i, all) => {
    let first = i;
    while (first > 0 && all[first - 1].current === r.current && all[first - 1].best === r.best) first--;
    return { ...r, place: first + 1 };
  });
}

/** "1st", "2nd", "3rd", "11th", "22nd". */
export function placeText(n: number): string {
  const t = n % 100, u = n % 10;
  const suf = t >= 11 && t <= 13 ? "th" : u === 1 ? "st" : u === 2 ? "nd" : u === 3 ? "rd" : "th";
  return `${n}${suf}`;
}

/** Two letters for the avatar: the first letters of the first two parts of the username, else its first two letters. */
export function initialsOf(username: string): string {
  const parts = username.split(/[^A-Za-z0-9]+/).filter(Boolean);
  const s = parts.length >= 2 ? parts[0][0] + parts[1][0] : (parts[0] ?? "?").slice(0, 2);
  return s.toUpperCase();
}

/** Which of the avatar tones (0–4) a username gets, the same every time. */
export function toneOf(username: string): number {
  let h = 0;
  for (const c of username) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 5;
}

/** "6 in a row". */
export const inARow = (n: number) => `${n} in a row`;

/** RECENT marks ending with a run of `current`: if `doneNow` is false the run ends the period before. Older periods
    follow `pattern` (a string of x and . read oldest first). For SAMPLE. */
function sampleRecent(current: number, doneNow: boolean, pattern: string): boolean[] {
  const r = [...pattern.padStart(RECENT, ".")].slice(-RECENT).map((c) => c === "x");
  const end = doneNow ? RECENT - 1 : RECENT - 2;
  for (let i = 0; i < RECENT; i++) if (i > end) r[i] = false;
  for (let k = 0; k < current && end - k >= 0; k++) r[end - k] = true;
  if (end - current >= 0) r[end - current] = false; // the miss before the run
  return r;
}

const SAMPLE_STREAKS: [current: number, best: number, doneNow: boolean, older: string][] = [
  [14, 14, true, ""], [11, 13, true, ""], [11, 12, false, ""], [10, 10, true, ""], [9, 12, true, "x"],
  [9, 9, false, ""], [8, 11, true, "xx"], [7, 7, true, "x.x"], [7, 7, false, "xx.x"], [6, 10, true, "xxx"],
  [6, 6, true, "x"], [5, 9, false, "xxxx"], [5, 5, true, ".xx"], [4, 8, true, "xxxxx"], [4, 4, true, "x.xx"],
  [3, 7, true, "xxxxxx"], [3, 3, false, "x.x.x"], [2, 6, true, "xxxxxx.x"], [2, 2, true, "xx.x.x"], [1, 5, true, "xxxxx..x"],
];

/** For /preview/results only: 20 sample members (sample_member_01 … 20), ranked by rankStreaks, and the visitor's own
    sample row outside the top 20. Not anyone's record. */
export const SAMPLE_RANKING: StreakRanking = {
  top: rankStreaks(SAMPLE_STREAKS.map(([current, best, doneNow, older], i) => ({
    username: `sample_member_${String(i + 1).padStart(2, "0")}`, current, best, recent: sampleRecent(current, doneNow, older), isMe: false,
  }))),
  me: { place: 34, username: "sample_member_you", current: 1, best: 3, recent: sampleRecent(1, true, "xxx..x"), isMe: true },
};
