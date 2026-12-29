/* Results on the Rewards Hub page (/rewards, preview /preview/rewards; database page slug "results"): quiz and challenge results, and later other
   kinds, shown publicly only once an admin has published each one.
   - A result's kind is data, not code: each carries `kind` (a slug such as "quiz") and its labels ("Quiz",
     "Quizzes"). The page's filter and groups come from the kinds present, so a new kind needs no new code.
   - Placings are by username, only for members who show their username on rankings (profiles.show_on_ranking);
     everyone else appears as "A member" (username null). Team accounts (admin, super admin, community leader) are
     never in results, as with streaks (lib/streaks.ts inStreaks).
   - Until a result is published, only the member themself sees their own result, on their dashboard (MyResult,
     from my_dashboard's `results` field, parsed by parseMyResults; lib/dashboard.ts).
   The database pieces are listed for the database owner in docs/progress/results.md.
   Pure: no React or Supabase imports, tested in lib/results.test.ts. */

/** One placing in a published result. username null = the member chose not to show it ("A member"). */
export type ResultPlacing = { place: number; username: string | null; isMe: boolean };

/** A published result, as public.published_results() returns it (parsed by parsePublishedResults). */
export type PublishedResult = {
  id: string;
  /** A slug such as "quiz" or "challenge"; new kinds arrive as data. */
  kind: string;
  /** "Quiz" */
  kindLabel: string;
  /** "Quizzes", for the filter and the group heading. */
  kindPlural: string;
  title: string;
  /** When the quiz or challenge took place (YYYY-MM-DD). */
  heldOn: string;
  /** When an admin published the result (YYYY-MM-DD). */
  publishedOn: string;
  /** How many members took part. */
  takingPart: number;
  /** Places in order, at most MAX_PLACINGS. */
  placings: ResultPlacing[];
};

/** The member's own result on their dashboard, published or not yet. */
export type MyResult = { id: string; kind: string; kindLabel: string; title: string; heldOn: string; place: number | null; takingPart: number | null; published: boolean };

export const MAX_PLACINGS = 10;
export const PUBLIC_NAME_HIDDEN = "A member";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const date = (v: unknown) => { const s = str(v); return /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : ""; };
const int = (v: unknown, min: number) => (typeof v === "number" && Number.isInteger(v) && v >= min ? v : null);
const slug = (v: unknown) => { const s = str(v).toLowerCase(); return /^[a-z][a-z0-9_-]{0,30}$/.test(s) ? s : ""; };
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function placingsOf(v: unknown): ResultPlacing[] {
  if (!Array.isArray(v)) return [];
  const out: ResultPlacing[] = [];
  for (const p of v) {
    if (!p || typeof p !== "object") continue;
    const o = p as Record<string, unknown>;
    const place = int(o.place, 1);
    if (place === null) continue;
    const u = str(o.username);
    out.push({ place, username: u && u.length <= 40 ? u : null, isMe: o.is_me === true });
  }
  return out.sort((a, b) => a.place - b.place).slice(0, MAX_PLACINGS);
}

/** Parses public.published_results(). Not an array → null (the section stays hidden). Rows that don't parse are dropped. */
export function parsePublishedResults(raw: unknown): PublishedResult[] | null {
  if (!Array.isArray(raw)) return null;
  const out: PublishedResult[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const id = str(o.id), kind = slug(o.kind), title = str(o.title), heldOn = date(o.held_on), publishedOn = date(o.published_on);
    const takingPart = int(o.taking_part, 0);
    if (!id || !kind || !title || !heldOn || !publishedOn || takingPart === null) continue;
    const kindLabel = str(o.kind_label) || cap(kind);
    out.push({ id, kind, kindLabel, kindPlural: str(o.kind_plural) || kindLabel, title, heldOn, publishedOn, takingPart, placings: placingsOf(o.placings) });
  }
  return sortResults(out);
}

/** Newest published first, then newest held, then title. */
export function sortResults<T extends { publishedOn: string; heldOn: string; title: string }>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => b.publishedOn.localeCompare(a.publishedOn) || b.heldOn.localeCompare(a.heldOn) || a.title.localeCompare(b.title));
}

export type ResultKind = { kind: string; label: string; plural: string; count: number };

/** The kinds present, in the order their newest result was published. Drives the filter. */
export function kindsOf(rows: readonly PublishedResult[]): ResultKind[] {
  const seen = new Map<string, ResultKind>();
  for (const r of sortResults(rows)) {
    const k = seen.get(r.kind);
    if (k) k.count += 1;
    else seen.set(r.kind, { kind: r.kind, label: r.kindLabel, plural: r.kindPlural, count: 1 });
  }
  return [...seen.values()];
}

/** Results grouped by kind (kindsOf order), each group newest first. */
export function groupByKind(rows: readonly PublishedResult[]): (ResultKind & { items: PublishedResult[] })[] {
  const sorted = sortResults(rows);
  return kindsOf(rows).map((k) => ({ ...k, items: sorted.filter((r) => r.kind === k.kind) }));
}

/** Only one kind, or all when kind is null. */
export const filterKind = (rows: readonly PublishedResult[], kind: string | null) => (kind ? rows.filter((r) => r.kind === kind) : [...rows]);

/** What the page shows for a placing's name. */
export const publicName = (p: ResultPlacing) => p.username ?? PUBLIC_NAME_HIDDEN;

/** Parses my_dashboard's `results` (the member's own, published or not). Not an array → null (the block is hidden). */
export function parseMyResults(raw: unknown): MyResult[] | null {
  if (!Array.isArray(raw)) return null;
  const out: MyResult[] = [];
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const id = str(o.id), kind = slug(o.kind), title = str(o.title), heldOn = date(o.held_on);
    if (!id || !kind || !title || !heldOn) continue;
    out.push({ id, kind, kindLabel: str(o.kind_label) || cap(kind), title, heldOn, place: int(o.place, 1), takingPart: int(o.taking_part, 0), published: o.published === true });
  }
  return out.sort((a, b) => b.heldOn.localeCompare(a.heldOn));
}

/** "21 Dec 2026" from "2026-12-21". */
export const resultDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/* ---------- SAMPLE, for /preview/results and the dashboard preview only. Not real quizzes, challenges or members. ---------- */

const P = (places: (number | null)[], me?: number): ResultPlacing[] =>
  places.map((n, i) => ({ place: i + 1, username: n === null ? null : `sample_member_${String(n).padStart(2, "0")}`, isMe: me === i + 1 }));

const QUIZ = { kind: "quiz", kindLabel: "Quiz", kindPlural: "Quizzes" };
const CHALLENGE = { kind: "challenge", kindLabel: "Challenge", kindPlural: "Challenges" };
const SWAG = { kind: "swag", kindLabel: "Swag", kindPlural: "Swag" };

export const SAMPLE_RESULTS: PublishedResult[] = sortResults([
  { id: "s-q3", ...QUIZ, title: "Sample quiz: vector search basics", heldOn: "2026-12-19", publishedOn: "2026-12-22", takingPart: 64,
    placings: [...P([4, 11, 2, null, 7]), { place: 6, username: "sample_member_you", isMe: true }, ...P([15, null, 9, 18]).map((p, i) => ({ ...p, place: i + 7 }))] },
  { id: "s-s1", ...SWAG, title: "Sample swag picks: December", heldOn: "2026-12-20", publishedOn: "2026-12-21", takingPart: 40, placings: P([1, 6, 14]) },
  { id: "s-c2", ...CHALLENGE, title: "Sample challenge: build a small retrieval demo", heldOn: "2026-12-07", publishedOn: "2026-12-15", takingPart: 23, placings: P([2, 8, null, 5, 13, 1]) },
  { id: "s-q2", ...QUIZ, title: "Sample quiz: prompt engineering", heldOn: "2026-12-05", publishedOn: "2026-12-08", takingPart: 58, placings: P([11, 4, 6, 3, null, 12, 17, 2]) },
  { id: "s-c1", ...CHALLENGE, title: "Sample challenge: classify support tickets", heldOn: "2026-11-23", publishedOn: "2026-11-30", takingPart: 19, placings: P([8, 2, 14, null, 6]) },
  { id: "s-q1", ...QUIZ, title: "Sample quiz: machine learning basics", heldOn: "2026-11-21", publishedOn: "2026-11-24", takingPart: 71, placings: P([3, 4, 11, 1, 9, null, 20]) },
]);

/** The member's own results in the dashboard preview: one not published yet, two published. */
export const SAMPLE_MY_RESULTS: MyResult[] = [
  { id: "s-q4", kind: "quiz", kindLabel: "Quiz", title: "Sample quiz: AWS AI services", heldOn: "2026-12-26", place: 3, takingPart: 52, published: false },
  { id: "s-q3", kind: "quiz", kindLabel: "Quiz", title: "Sample quiz: vector search basics", heldOn: "2026-12-19", place: 6, takingPart: 64, published: true },
  { id: "s-c2", kind: "challenge", kindLabel: "Challenge", title: "Sample challenge: build a small retrieval demo", heldOn: "2026-12-07", place: null, takingPart: 23, published: true },
];
