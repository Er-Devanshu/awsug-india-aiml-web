/* Member pages (/dashboard/announcements, /dashboard/learnings, /dashboard/ranking): server data loaders and the
   pure, defensive parsers behind them. Anything missing or odd is dropped or becomes the empty state, never a crash
   and never made-up data. The parsers are pure and tested in lib/member-pages.test.ts. */
import type { SupabaseClient } from "@supabase/supabase-js";
import { announcementLinkOk, learningUrlOk, LEVELS, sortAnnouncements, type Announcement, type LearningItem, type LearningLevel, type RankingRow } from "./content.ts";

const obj = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : null);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const optStr = (v: unknown) => (typeof v === "string" && v.trim() !== "" ? v.trim() : null);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);

/* ---------- Announcements ---------- */

/** Published announcements only, with a title, body and date; a link that fails the site's rule is dropped. */
export function parseAnnouncements(raw: unknown): Announcement[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r) => {
    const o = obj(r);
    if (!o || typeof o.id !== "string" || o.id === "") return [];
    const title = str(o.title).trim(), body = str(o.body).trim(), created = str(o.created_at);
    if (!title || !body || !created || o.is_published !== true) return [];
    const link = optStr(o.link);
    return [{
      id: o.id, title, body, link: link && announcementLinkOk(link) ? link : null,
      is_pinned: o.is_pinned === true, is_published: true,
      published_at: optStr(o.published_at), created_at: created,
    }];
  });
}

const when = (a: Announcement) => a.published_at ?? a.created_at;
/** Newest first by date, pinned or not (for the dashboard's short list). */
export const newestFirst = (a: Announcement[]) => [...a].sort((x, y) => when(y).localeCompare(when(x)));

/** Plain-text body → paragraphs (split on blank lines), each a list of lines (single line breaks kept). */
export function bodyParagraphs(body: string): string[][] {
  return body.replace(/\r\n?/g, "\n").split(/\n\s*\n/)
    .map((p) => p.split("\n").map((l) => l.trim()).filter((l) => l !== ""))
    .filter((p) => p.length > 0);
}

/** "26 December 2026", in India time. Empty when the date can't be read. */
export function longDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(d);
}

/** Internal (/path) or external (https://) link, or null. */
export const linkKind = (link: string | null): "internal" | "external" | null =>
  !link ? null : link.startsWith("/") ? "internal" : "external";

/* ---------- Learnings ---------- */

export type Progress = "none" | "started" | "done";
export type LearningWithProgress = LearningItem & { progress: Progress };

/** Published learnings with a safe link, ordered by sort_order then title. */
export function parseLearnings(raw: unknown): LearningItem[] {
  if (!Array.isArray(raw)) return [];
  const items = raw.flatMap((r): LearningItem[] => {
    const o = obj(r);
    if (!o || typeof o.id !== "string" || o.id === "" || o.is_published !== true) return [];
    const title = str(o.title).trim(), url = str(o.url).trim();
    if (!title || !learningUrlOk(url)) return [];
    const level = LEVELS.includes(o.level as LearningLevel) ? (o.level as LearningLevel) : null;
    return [{ id: o.id, title, summary: optStr(o.summary), url, topic: optStr(o.topic), level, is_published: true, sort_order: num(o.sort_order) ?? 0 }];
  });
  return items.sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title, "en-GB"));
}

/** Own learning_progress rows → id → started|done. Column names are read defensively. */
export function parseProgress(raw: unknown): Record<string, "started" | "done"> {
  const out: Record<string, "started" | "done"> = {};
  if (!Array.isArray(raw)) return out;
  for (const r of raw) {
    const o = obj(r);
    if (!o) continue;
    const id = str(o.learning_id ?? o.learning);
    const status = o.status ?? (o.done_at ? "done" : o.started_at ? "started" : null);
    if (id && (status === "started" || status === "done")) out[id] = status;
  }
  return out;
}

export const joinProgress = (items: LearningItem[], progress: Record<string, "started" | "done">): LearningWithProgress[] =>
  items.map((i) => ({ ...i, progress: progress[i.id] ?? "none" }));

export function progressSummary(items: { progress: Progress }[]) {
  const done = items.filter((i) => i.progress === "done").length;
  const started = items.filter((i) => i.progress === "started").length;
  return { total: items.length, done, started, notYet: items.length - done - started };
}

/** Topics in first-seen order (case-insensitive unique), and levels that are present, in LEVELS order. */
export function learningFacets(items: LearningItem[]) {
  const seen = new Map<string, string>();
  for (const i of items) if (i.topic && !seen.has(i.topic.toLowerCase())) seen.set(i.topic.toLowerCase(), i.topic);
  return { topics: [...seen.values()], levels: LEVELS.filter((l) => items.some((i) => i.level === l)) };
}

export function filterLearnings<T extends LearningItem>(items: T[], topic: string | null, level: string | null): T[] {
  return items.filter((i) =>
    (!topic || (i.topic ?? "").toLowerCase() === topic.toLowerCase()) && (!level || i.level === level));
}

/* ---------- Ranking ---------- */

export type Track = "overall" | "challenge";

/** rpc ranking rows → up to 100 well-formed rows by place. */
export function parseRanking(raw: unknown): RankingRow[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r) => {
    const o = obj(r);
    const place = num(o?.place), points = num(o?.points), username = str(o?.username).trim();
    if (!o || place === null || place < 1 || points === null || !username) return [];
    return [{ place, username, points }];
  }).sort((a, b) => a.place - b.place).slice(0, 100);
}

/* ---------- Loaders (server) ---------- */

type Loaded<T> = { items: T; failed: boolean };

/** Without a limit: every published announcement, pinned first then newest. With a limit: the newest `limit` by
    date (for the dashboard's short list). RLS already gives members published ones only; we filter again. */
export async function loadAnnouncements(supabase: SupabaseClient, limit?: number): Promise<Loaded<Announcement[]>> {
  try {
    let q = supabase.from("announcements").select("id, title, body, link, is_pinned, is_published, published_at, created_at")
      .eq("is_published", true).order("published_at", { ascending: false, nullsFirst: false });
    if (limit) q = q.limit(limit);
    else q = q.limit(200);
    const { data, error } = await q;
    if (error) return { items: [], failed: true };
    const items = parseAnnouncements(data);
    return { items: limit ? newestFirst(items).slice(0, limit) : sortAnnouncements(items), failed: false };
  } catch {
    return { items: [], failed: true };
  }
}

/** Published learnings joined with the viewer's own progress (a failed progress read just means "not started"). */
export async function loadLearnings(supabase: SupabaseClient): Promise<Loaded<LearningWithProgress[]>> {
  try {
    const [l, p] = await Promise.all([
      supabase.from("learnings").select("id, title, summary, url, topic, level, is_published, sort_order")
        .eq("is_published", true).order("sort_order", { ascending: true }).order("title", { ascending: true }),
      supabase.from("learning_progress").select("*").then((r) => r, () => ({ data: null, error: true })),
    ]);
    if (l.error) return { items: [], failed: true };
    return { items: joinProgress(parseLearnings(l.data), p.error ? {} : parseProgress(p.data)), failed: false };
  } catch {
    return { items: [], failed: true };
  }
}

export async function loadRanking(supabase: SupabaseClient, track: Track): Promise<Loaded<RankingRow[]>> {
  try {
    const { data, error } = await supabase.rpc("ranking", { p_track: track });
    if (error) return { items: [], failed: true };
    return { items: parseRanking(data), failed: false };
  } catch {
    return { items: [], failed: true };
  }
}
