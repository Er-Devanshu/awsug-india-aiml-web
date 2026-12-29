/* The member dashboard's data: the shape returned by supabase.rpc("my_dashboard"), the member's own points_ledger
   rows and the levels table, defensive parsers (anything missing or odd becomes the zero state, never a crash), the
   pure helpers that decide what the dashboard shows, and clearly labelled SAMPLE data for the local-only preview.
   Pure: no Supabase imports, so it can be tested with node. */

import { profileDetails, type DetailsSource } from "./profile.ts";
import { parseMyResults, SAMPLE_MY_RESULTS, type MyResult } from "./results.ts";

export type Level = { points: number; level: number; level_starts_at: number; next_level_at: number | null };
export type Period = { starts_on: string; quiz: number; challenge: number; blog: number; active: boolean };
export type Streak = { current: number; best: number; done_this_period: boolean; period_ends_on: string };
export type RankingStatus = "ranked" | "no_points" | "hidden" | "team";
export type RankRow = { place: number; username: string; points: number; is_me: boolean };
export type Ranking = { my_place: number | null; ranked_members: number; top: RankRow[]; near: RankRow[] };
export type NextLearning = { id: string; title: string; url: string; topic: string | null; level: string | null; started: boolean };
export type Learning = { published: number; started: number; done: number; next: NextLearning[] };
export type Recent = { source: "quiz" | "challenge" | "blog" | string; title: string; points: number; at: string };

export type Dashboard = {
  overall: Level; challenge: Level; points_last_30_days: number;
  counts: { quizzes: number; challenges: number; blogs: number };
  periods: Period[]; streak: Streak | null; ranking_status: RankingStatus;
  ranking_overall: Ranking; ranking_challenge: Ranking; learning: Learning; recent: Recent[];
  /** The member's own quiz and challenge results, published or not yet (my_dashboard `results`, lib/results.ts).
      null when the field isn't there yet: the dashboard hides the block. Always empty for team accounts. */
  results: MyResult[] | null;
};

/** One row of points_ledger (the member's own). `at` is earned_at. A row with 0 points still means they took part. */
export type LedgerRow = { id: string; source: string; title: string; points: number; at: string };
/** One row of the levels table. */
export type LevelRow = { track: "overall" | "challenge"; level: number; min_points: number };
/** The next Meetup event, as the dashboard needs it (a subset of MeetupEvent in lib/meetup.ts). */
export type DashEvent = { title: string; startsAt: string; url: string; online: boolean; location: string };
/** A published announcement, as the dashboard needs it. */
export type DashAnnouncement = { id: string; title: string; body: string; link: string | null; published_at: string | null; created_at: string };
export type ProfileStep = { key: string; label: string };

export const MAX_LEVEL = 5;
const STATUSES: RankingStatus[] = ["ranked", "no_points", "hidden", "team"];
const DAY = 86_400_000;

const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});
const arr = (v: unknown) => (Array.isArray(v) ? v : []);
const time = (iso: string) => { const t = Date.parse(iso.length === 10 ? `${iso}T00:00:00+05:30` : iso); return Number.isNaN(t) ? null : t; };

const level = (v: unknown): Level => {
  const o = obj(v);
  return { points: num(o.points), level: Math.max(1, num(o.level)), level_starts_at: num(o.level_starts_at), next_level_at: typeof o.next_level_at === "number" ? o.next_level_at : null };
};
const row = (r: unknown): RankRow => { const x = obj(r); return { place: num(x.place), username: str(x.username), points: num(x.points), is_me: x.is_me === true }; };
const ranking = (v: unknown): Ranking => {
  const o = obj(v);
  return {
    my_place: typeof o.my_place === "number" ? o.my_place : null,
    ranked_members: num(o.ranked_members),
    top: arr(o.top).slice(0, 10).map(row),
    near: arr(o.near).slice(0, 5).map(row).filter((r) => r.place > 0),
  };
};

/** Turns whatever the RPC returned into a complete Dashboard. Missing parts become zeros and empty lists. */
export function parseDashboard(raw: unknown): Dashboard {
  const o = obj(raw);
  const c = obj(o.counts), l = obj(o.learning), s = o.streak;
  const st = STATUSES.includes(o.ranking_status as RankingStatus) ? (o.ranking_status as RankingStatus) : "no_points";
  return {
    overall: level(o.overall), challenge: level(o.challenge), points_last_30_days: num(o.points_last_30_days),
    counts: { quizzes: num(c.quizzes), challenges: num(c.challenges), blogs: num(c.blogs) },
    periods: arr(o.periods).slice(-12).map((p) => {
      const x = obj(p);
      return { starts_on: str(x.starts_on), quiz: num(x.quiz), challenge: num(x.challenge), blog: num(x.blog), active: x.active === true };
    }),
    streak: s && typeof s === "object" ? (() => { const x = obj(s); return { current: num(x.current), best: num(x.best), done_this_period: x.done_this_period === true, period_ends_on: str(x.period_ends_on) }; })() : null,
    ranking_status: st,
    ranking_overall: ranking(o.ranking_overall), ranking_challenge: ranking(o.ranking_challenge),
    learning: {
      published: num(l.published), started: num(l.started), done: num(l.done),
      next: arr(l.next).slice(0, 3).map((n) => { const x = obj(n); return { id: str(x.id), title: str(x.title), url: str(x.url), topic: x.topic ? str(x.topic) : null, level: x.level ? str(x.level) : null, started: x.started === true }; }),
    },
    recent: arr(o.recent).slice(0, 8).map((r) => { const x = obj(r); return { source: str(x.source), title: str(x.title), points: num(x.points), at: str(x.at) }; }),
    results: st === "team" ? [] : parseMyResults(o.results),
  };
}

/** points_ledger rows (select id, source, title, points, earned_at), oldest first. Rows without a readable date are dropped. */
export function parseLedger(raw: unknown): LedgerRow[] {
  return arr(raw).flatMap((r) => {
    const x = obj(r);
    const at = str(x.earned_at) || str(x.at);
    if (time(at) === null) return [];
    return [{ id: str(x.id) || at, source: str(x.source), title: str(x.title), points: num(x.points), at }];
  }).sort((a, b) => (time(a.at) ?? 0) - (time(b.at) ?? 0));
}

/** levels rows (track, level, min_points). Anything odd is dropped. */
export function parseLevels(raw: unknown): LevelRow[] {
  return arr(raw).flatMap((r) => {
    const x = obj(r);
    if (x.track !== "overall" && x.track !== "challenge") return [];
    if (typeof x.level !== "number" || typeof x.min_points !== "number") return [];
    return [{ track: x.track, level: x.level, min_points: x.min_points }];
  });
}

/** Points with Indian-English grouping, e.g. 12,450. */
export const fmt = (n: number) => new Intl.NumberFormat("en-IN").format(Math.round(n));
export const pts = (n: number) => `${fmt(n)} ${Math.abs(n) === 1 ? "point" : "points"}`;

/** en-GB ordinal: 1st 2nd 3rd 4th 11th 12th 13th 21st 22nd 101st 111th. */
export function ordinal(n: number): string {
  const tens = n % 100, ones = n % 10;
  const suffix = tens >= 11 && tens <= 13 ? "th" : ones === 1 ? "st" : ones === 2 ? "nd" : ones === 3 ? "rd" : "th";
  return `${fmt(n)}${suffix}`;
}

/** "20 more points to level 2", or the top-level line. Progress 0–1 within the current level. */
export function levelProgress(l: Level): { pct: number; text: string } {
  if (l.level >= MAX_LEVEL) return { pct: 1, text: `Level ${MAX_LEVEL}, the highest level` };
  if (l.next_level_at === null) return { pct: 0, text: `Your first points start you on the way to level ${l.level + 1}` };
  const span = Math.max(1, l.next_level_at - l.level_starts_at);
  const pct = Math.min(1, Math.max(0, (l.points - l.level_starts_at) / span));
  const left = Math.max(0, l.next_level_at - l.points);
  return { pct, text: `${fmt(left)} more ${left === 1 ? "point" : "points"} to level ${l.level + 1}` };
}

/** "4 of 57", or null when not placed. */
export const placeText = (r: Ranking) => (r.my_place ? `${fmt(r.my_place)} of ${fmt(r.ranked_members)}` : null);

/** "2 Dec" style short date from YYYY-MM-DD or a full ISO time, in India time. */
export function shortDate(iso: string): string {
  const t = time(iso);
  if (t === null) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(t);
}

/** "Saturday 10 January, 7:00 pm IST" for an event start. */
export function eventWhen(iso: string): string {
  const t = time(iso);
  if (t === null) return "";
  const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(t);
  const at = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(t).replace(/\s/g, " ").toLowerCase();
  return `${day}, ${at} IST`;
}

export const periodTotal = (p: Period) => p.quiz + p.challenge + p.blog;

/** Twelve two-week periods ending with the current one, all at zero; used when the RPC returns fewer. */
export function zeroPeriods(today = new Date()): Period[] {
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(today.getTime() - (11 - i) * 14 * DAY);
    return { starts_on: d.toISOString().slice(0, 10), quiz: 0, challenge: 0, blog: 0, active: false };
  });
}

/** True when the member has nothing at all yet (the zero state). */
export const isEmpty = (d: Dashboard) => d.overall.points === 0 && d.recent.length === 0 && d.learning.done === 0 && d.learning.started === 0;

/** The sample previews (/dashboard/preview/*) answer only in development or where the server-only setting
    LOCAL_PREVIEW=true is set (in .env.local, which git ignores). Off by default, so the public site answers 404.
    Always off on Vercel (VERCEL is set there), whatever else is set. */
export const previewAllowed = (env: Record<string, string | undefined> = process.env) =>
  !env.VERCEL && (env.NODE_ENV === "development" || env.LOCAL_PREVIEW === "true");

/* ---------- What the dashboard shows ---------- */

export const SOURCE_LABEL: Record<string, string> = { quiz: "Quiz", challenge: "Challenge", blog: "Blog post" };
export const SOURCE_PLURAL: Record<string, string> = { quiz: "Quizzes", challenge: "Challenges", blog: "Blog posts" };

export type HistoryPoint = LedgerRow & { t: number; total: number };

/** The running total over the window: the total at the window start (overall points minus everything earned since)
    and one point per ledger row in the window, with the total after it. */
export function buildHistory(overallPoints: number, ledger: LedgerRow[], from: number): { start: number; points: HistoryPoint[] } {
  const inWindow = ledger.map((r) => ({ ...r, t: time(r.at) ?? 0 })).filter((r) => r.t >= from);
  const start = Math.max(0, overallPoints - inWindow.reduce((s, r) => s + r.points, 0));
  let total = start;
  return { start, points: inWindow.map((r) => ({ ...r, total: (total += r.points) })) };
}

/** Where the window starts: the first period's start, else 24 weeks before now. */
export function windowStart(periods: Period[], now: number): number {
  const t = periods[0] ? time(periods[0].starts_on) : null;
  return t ?? now - 168 * DAY;
}

/** Level lines for the chart: thresholds above level 1 from the levels table, else the two the RPC sent. */
export function thresholds(levels: LevelRow[], track: "overall" | "challenge", fallback: Level): { level: number; min: number }[] {
  const rows = levels.filter((l) => l.track === track && l.min_points > 0).map((l) => ({ level: l.level, min: l.min_points }));
  if (rows.length) return rows.sort((a, b) => a.min - b.min);
  const out: { level: number; min: number }[] = [];
  if (fallback.level_starts_at > 0) out.push({ level: fallback.level, min: fallback.level_starts_at });
  if (fallback.next_level_at) out.push({ level: fallback.level + 1, min: fallback.next_level_at });
  return out;
}

/** Points per source over the whole ledger, only sources with points, biggest first. */
export function bySource(ledger: LedgerRow[]): { source: string; label: string; points: number; count: number }[] {
  const m = new Map<string, { points: number; count: number }>();
  for (const r of ledger) {
    const k = SOURCE_LABEL[r.source] ? r.source : "other";
    const e = m.get(k) ?? { points: 0, count: 0 };
    e.points += r.points; e.count += 1; m.set(k, e);
  }
  return [...m].filter(([, e]) => e.points > 0).map(([source, e]) => ({ source, label: SOURCE_PLURAL[source] ?? "Other", ...e }))
    .sort((a, b) => b.points - a.points);
}

/** The member and up to two people either side: `near` from the RPC, else a slice of the top ten around them. */
export function around(r: Ranking): RankRow[] {
  if (r.near.some((x) => x.is_me)) return r.near;
  const i = r.top.findIndex((x) => x.is_me);
  return i < 0 ? [] : r.top.slice(Math.max(0, i - 2), i + 3);
}

/** "5 points behind priya_ml", "level with priya_ml", or for first place "40 points ahead of priya_ml". */
export function gapText(r: Ranking): string | null {
  const rows = around(r);
  const i = rows.findIndex((x) => x.is_me);
  if (i < 0) return null;
  const me = rows[i], above = rows[i - 1], below = rows[i + 1];
  if (above && above.username) {
    const d = above.points - me.points;
    return d <= 0 ? `level with ${above.username}` : `${pts(d)} behind ${above.username}`;
  }
  if (below && below.username && me.points > below.points) return `${pts(me.points - below.points)} ahead of ${below.username}`;
  return null;
}

/** Profile details still missing, from the same list the profile page counts (photo included). */
export function profileSteps(p: DetailsSource): ProfileStep[] {
  return profileDetails(p).filter((d) => !d.done).map(({ key, label }) => ({ key, label }));
}

export type Fact = { key: string; value: string; context?: string };

/** The numbers strip. A fact appears only when there is something real behind it: never a zero. */
export function facts(d: Dashboard, ledger: LedgerRow[], now: number, learningsOpen: boolean): Fact[] {
  const out: Fact[] = [];
  if (d.overall.points > 0) {
    const last = d.points_last_30_days;
    const prev = ledger.filter((r) => { const t = time(r.at) ?? 0; return t >= now - 60 * DAY && t < now - 30 * DAY; }).reduce((s, r) => s + r.points, 0);
    let context: string | undefined;
    if (last > 0) {
      context = `${fmt(last)} in the last 30 days`;
      if (prev > 0) context += last > prev ? `, up from ${fmt(prev)}` : last < prev ? `, down from ${fmt(prev)}` : ", same as the 30 days before";
    }
    out.push({ key: "points", value: pts(d.overall.points), context });
  }
  if (d.ranking_status === "ranked" && d.ranking_overall.my_place) {
    out.push({ key: "place", value: `${ordinal(d.ranking_overall.my_place)} of ${fmt(d.ranking_overall.ranked_members)}`, context: gapText(d.ranking_overall) ?? undefined });
  }
  if (d.ranking_status === "ranked" && d.ranking_challenge.my_place) {
    out.push({ key: "challenge", value: `${ordinal(d.ranking_challenge.my_place)} of ${fmt(d.ranking_challenge.ranked_members)}`, context: "in challenges" });
  }
  if (learningsOpen && d.learning.done > 0) {
    out.push({ key: "learning", value: `${fmt(d.learning.done)} of ${fmt(d.learning.published)}`, context: "courses done" });
  }
  return out;
}

export type NextUp =
  | { kind: "learning"; item: NextLearning }
  | { kind: "event"; event: DashEvent }
  | { kind: "profile"; steps: ProfileStep[] }
  | null;

/** The one thing in the main position: a learning started and not finished, else the next event, else the profile steps. */
export function pickNextUp(o: { learningsOpen: boolean; learning: Learning; event: DashEvent | null; steps: ProfileStep[] }): NextUp {
  const started = o.learningsOpen ? o.learning.next.find((n) => n.started && n.url) : undefined;
  if (started) return { kind: "learning", item: started };
  if (o.event) return { kind: "event", event: o.event };
  if (o.steps.length) return { kind: "profile", steps: o.steps };
  return null;
}

/* ---------- SAMPLE DATA, for /dashboard/preview only. Not real members, events or scores. ---------- */

export type SampleExtras = {
  ledger: LedgerRow[]; levels: LevelRow[]; open: string[]; announcements: DashAnnouncement[];
  event: DashEvent | null; steps: ProfileStep[]; now: string;
};
export type Persona = "newToday" | "month" | "active" | "admin";

const SAMPLE_NOW = "2026-12-26T12:00:00+05:30";
const FIRST_PERIOD = Date.UTC(2026, 6, 13);
const iso = (d: string) => `${d}T19:00:00+05:30`;

export const SAMPLE_EVENT: DashEvent = {
  title: "Sample event: building agents on Amazon Bedrock", startsAt: "2027-01-10T19:00:00+05:30",
  url: "https://www.meetup.com/awsaimlindia/events/", online: true, location: "Online",
};

const SAMPLE_LEVELS: LevelRow[] = [
  ...[0, 100, 500, 1500, 4000].map((m, i) => ({ track: "overall" as const, level: i + 1, min_points: m })),
  ...[0, 100, 300, 800, 2000].map((m, i) => ({ track: "challenge" as const, level: i + 1, min_points: m })),
];

const SAMPLE_ANN: DashAnnouncement[] = [
  { id: "sa2", title: "Sample announcement: January session dates", body: "Sample text for an announcement. The team writes these in plain text.", link: null, published_at: iso("2026-12-20"), created_at: iso("2026-12-20") },
  { id: "sa1", title: "Sample announcement: welcome to the member area", body: "Sample text. Announcements can link to a page.", link: "/events", published_at: iso("2026-12-01"), created_at: iso("2026-12-01") },
];

const L = (d: string, source: string, title: string, points: number): LedgerRow => ({ id: `${source}-${d}`, source, title, points, at: iso(d) });
const ACTIVE_LEDGER: LedgerRow[] = [
  L("2026-06-10", "quiz", "Sample quiz 1", 40), L("2026-06-24", "quiz", "Sample quiz 2", 40),
  L("2026-07-29", "quiz", "Sample quiz 3", 60), L("2026-08-12", "quiz", "Sample quiz 4", 80),
  L("2026-08-26", "challenge", "Sample challenge 1", 120), L("2026-08-28", "quiz", "Sample quiz 5", 40),
  L("2026-09-23", "quiz", "Sample quiz 6", 70), L("2026-09-30", "blog", "Sample blog post 1", 50),
  L("2026-10-07", "quiz", "Sample quiz 7", 0), L("2026-10-08", "quiz", "Sample quiz 8", 90),
  L("2026-10-21", "challenge", "Sample challenge 2", 150), L("2026-10-22", "quiz", "Sample quiz 9", 100),
  L("2026-11-04", "quiz", "Sample quiz 10", 80), L("2026-11-18", "blog", "Sample blog post 2", 100),
  L("2026-11-19", "quiz", "Sample quiz 11", 60), L("2026-12-02", "challenge", "Sample challenge 3", 150),
  L("2026-12-08", "quiz", "Sample quiz 12", 90), L("2026-12-22", "quiz", "Sample quiz 13", 70),
];
const MONTH_LEDGER: LedgerRow[] = [
  L("2026-12-03", "quiz", "Sample quiz 11", 60), L("2026-12-08", "quiz", "Sample quiz 12", 0),
  L("2026-12-17", "challenge", "Sample challenge 3", 40), L("2026-12-22", "quiz", "Sample quiz 13", 30),
];

function periodsFrom(ledger: LedgerRow[]): Period[] {
  return Array.from({ length: 12 }, (_, i) => {
    const a = FIRST_PERIOD + i * 14 * DAY, b = a + 14 * DAY;
    const p: Period = { starts_on: new Date(a).toISOString().slice(0, 10), quiz: 0, challenge: 0, blog: 0, active: false };
    for (const r of ledger) {
      const t = time(r.at) ?? 0;
      if (t < a || t >= b) continue;
      p.active = true;
      if (r.source === "quiz" || r.source === "challenge" || r.source === "blog") p[r.source] += r.points;
    }
    return p;
  });
}
const recentFrom = (ledger: LedgerRow[]): Recent[] => [...ledger].reverse().slice(0, 8).map((r) => ({ source: r.source, title: r.title, points: r.points, at: r.at }));
const rank = (place: number, username: string, points: number, is_me = false): RankRow => ({ place, username, points, is_me });
const sum = (l: LedgerRow[]) => l.reduce((s, r) => s + r.points, 0);
const zeroRank: Ranking = { my_place: null, ranked_members: 57, top: [], near: [] };
const LEARN: NextLearning[] = [
  { id: "s1", title: "Sample course: Prompt engineering basics", url: "https://skillbuilder.aws/", topic: "Generative AI", level: "Beginner", started: true },
  { id: "s2", title: "Sample course: Machine learning basics", url: "https://skillbuilder.aws/", topic: "Machine learning", level: "Beginner", started: false },
  { id: "s3", title: "Sample course: MLOps on AWS", url: "https://skillbuilder.aws/", topic: "MLOps", level: "Intermediate", started: false },
];

const TOP: RankRow[] = [2950, 2710, 2480, 2300, 2120, 1990, 1860, 1700, 1580, 1450].map((p, i) => rank(i + 1, `sample_member_${i + 1}`, p));

const zeroDash = (): Dashboard => ({
  ...parseDashboard(null),
  periods: periodsFrom([]),
  streak: { current: 0, best: 0, done_this_period: false, period_ends_on: "2027-01-03" },
});

const active: Dashboard = {
  overall: { points: sum(ACTIVE_LEDGER), level: 3, level_starts_at: 500, next_level_at: 1500 },
  challenge: { points: 420, level: 3, level_starts_at: 300, next_level_at: 800 },
  points_last_30_days: 310,
  counts: { quizzes: 13, challenges: 3, blogs: 2 },
  periods: periodsFrom(ACTIVE_LEDGER),
  streak: { current: 7, best: 7, done_this_period: true, period_ends_on: "2027-01-03" },
  ranking_status: "ranked",
  ranking_overall: {
    my_place: 12, ranked_members: 57, top: TOP,
    near: [rank(10, "sample_member_10", 1450), rank(11, "sample_member_11", 1395), rank(12, "you_sample", sum(ACTIVE_LEDGER), true), rank(13, "sample_member_13", 1210), rank(14, "sample_member_14", 1180)],
  },
  ranking_challenge: {
    my_place: 4, ranked_members: 31,
    top: [900, 760, 610, 420, 380, 300, 250, 210, 150, 90].map((p, i) => rank(i + 1, i === 3 ? "you_sample" : `sample_member_${i + 21}`, p, i === 3)),
    near: [rank(2, "sample_member_22", 760), rank(3, "sample_member_23", 610), rank(4, "you_sample", 420, true), rank(5, "sample_member_25", 380), rank(6, "sample_member_26", 300)],
  },
  learning: { published: 12, started: 1, done: 5, next: LEARN },
  recent: recentFrom(ACTIVE_LEDGER),
  results: SAMPLE_MY_RESULTS,
};

const month: Dashboard = {
  ...zeroDash(),
  overall: { points: sum(MONTH_LEDGER), level: 2, level_starts_at: 100, next_level_at: 500 },
  challenge: { points: 40, level: 1, level_starts_at: 0, next_level_at: 100 },
  points_last_30_days: sum(MONTH_LEDGER),
  counts: { quizzes: 3, challenges: 1, blogs: 0 },
  periods: periodsFrom(MONTH_LEDGER),
  streak: { current: 2, best: 2, done_this_period: true, period_ends_on: "2027-01-03" },
  ranking_status: "ranked",
  ranking_overall: {
    my_place: 31, ranked_members: 57, top: TOP,
    near: [rank(29, "sample_member_29", 180), rank(30, "sample_member_30", 150), rank(31, "you_sample", sum(MONTH_LEDGER), true), rank(32, "sample_member_32", 120), rank(33, "sample_member_33", 90)],
  },
  ranking_challenge: { my_place: 27, ranked_members: 31, top: [], near: [] },
  learning: { published: 12, started: 0, done: 0, next: LEARN.map((n) => ({ ...n, started: false })) },
  recent: recentFrom(MONTH_LEDGER),
};

const admin: Dashboard = {
  ...zeroDash(), ranking_status: "team", ranking_overall: zeroRank, ranking_challenge: zeroRank,
  learning: { published: 12, started: 0, done: 0, next: LEARN.map((n) => ({ ...n, started: false })) },
};

/** One sample member per preview persona. Usernames say "sample"; numbers are invented. */
export const SAMPLES: Record<Persona, Dashboard> = { newToday: zeroDash(), month, active, admin };

/** The rest of what each persona's dashboard needs (ledger, levels, open sections, announcements, event, profile steps). */
export const SAMPLE_EXTRAS: Record<Persona, SampleExtras> = {
  newToday: { ledger: [], levels: SAMPLE_LEVELS, open: [], announcements: [], event: SAMPLE_EVENT, now: SAMPLE_NOW,
    steps: profileSteps({ city: null, occupation: null, aws_experience: null, topics: null, linkedin_url: null, avatar_url: null }) },
  month: { ledger: MONTH_LEDGER, levels: SAMPLE_LEVELS, open: ["announcements", "learnings", "ranking"], announcements: SAMPLE_ANN, event: SAMPLE_EVENT, now: SAMPLE_NOW,
    steps: profileSteps({ city: "Sample city", occupation: "student", aws_experience: null, topics: null, linkedin_url: null, avatar_url: null }) },
  active: { ledger: ACTIVE_LEDGER, levels: SAMPLE_LEVELS, open: ["announcements", "learnings", "ranking"], announcements: SAMPLE_ANN, event: SAMPLE_EVENT, now: SAMPLE_NOW, steps: [] },
  admin: { ledger: [], levels: SAMPLE_LEVELS, open: ["announcements", "learnings", "ranking"], announcements: SAMPLE_ANN, event: SAMPLE_EVENT, now: SAMPLE_NOW, steps: [] },
};

/** The extras for a SAMPLES entry, found by identity (so a preview that passes only `data` still gets the rest). */
export function sampleExtrasFor(d: Dashboard): SampleExtras | null {
  const k = (Object.keys(SAMPLES) as Persona[]).find((p) => SAMPLES[p] === d);
  return k ? SAMPLE_EXTRAS[k] : null;
}

/** Kept for older callers: the active sample member. */
export const SAMPLE: Dashboard = active;
