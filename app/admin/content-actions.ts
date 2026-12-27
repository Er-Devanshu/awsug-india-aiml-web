"use server";
/* Admin area: announcements, learning picks and member section switches. Each action checks who is signed in again,
   needs an Admin or Community Leader with an authenticator code from the last 12 hours, validates with the same
   rules the database uses (lib/content.ts), and reads back the changed row so a change the database quietly refused
   (row-level security returns zero rows, not an error) is reported instead of looking saved. */
import { refresh, updateTag } from "next/cache";
import { viewerForAction, type Viewer } from "@/lib/auth";
import { friendlyError } from "@/lib/auth-errors";
import { isTeam } from "@/lib/leaders";
import { checkAnnouncement, checkLearning, LEVELS, type FieldErrors, type LearningLevel } from "@/lib/content";
import { MEMBER_SLUGS, SITE_PAGES_TAG } from "@/lib/pages";
import { SUMMARY_MAX, TOPIC_MAX } from "@/components/admin/limits";

export type ContentResult = { ok?: boolean; error?: string; fieldErrors?: FieldErrors; message?: string };

const ID = /^[0-9A-Za-z-]{1,64}$/;
const STALE_STEP = "It's been more than 12 hours since you confirmed with your authenticator app. Refresh the page and enter a new code to carry on.";
const ZERO_ROWS = "That change wasn't saved. The item may have been deleted, or your permission may have changed. Refresh the page and try again.";
const GONE = "We couldn't find that item. It may already have been deleted. Refresh the page to see the latest list.";

type Gate = { viewer: Viewer } | { error: string };
async function staff(): Promise<Gate> {
  const viewer = await viewerForAction();
  if (!viewer) return { error: friendlyError("not_signed_in") };
  if (!isTeam(viewer.role)) return { error: friendlyError("not_allowed") };
  if (!viewer.freshSecondStep) return { error: STALE_STEP };
  return { viewer };
}

/** Row-level security refusals on insert come back as 42501; everything else goes through friendlyError. */
function dbError(err: { code?: string } | null): string {
  if (err?.code === "42501") return friendlyError("not_allowed");
  return friendlyError(err);
}

const str = (v: unknown, max = 5000) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").trim().slice(0, max) : "");
const hasErrors = (e: FieldErrors) => Object.keys(e).length > 0;

/* ---------- Announcements ---------- */

export type AnnouncementInput = { id?: string; title: string; body: string; link: string; is_pinned: boolean; is_published: boolean };

export async function saveAnnouncement(input: AnnouncementInput): Promise<ContentResult> {
  const g = await staff();
  if ("error" in g) return { error: g.error };
  const title = str(input?.title, 200), body = str(input?.body, 4000), link = str(input?.link, 500);
  const fieldErrors = checkAnnouncement({ title, body, link });
  if (hasErrors(fieldErrors)) return { fieldErrors, error: "Please check the highlighted fields." };
  /* Only these columns may be written; the database sets published_at itself on first publish. */
  const row = { title, body, link: link || null, is_pinned: input.is_pinned === true, is_published: input.is_published === true };
  const table = g.viewer.supabase.from("announcements");

  if (input.id !== undefined) {
    if (typeof input.id !== "string" || !ID.test(input.id)) return { error: GONE };
    const { data, error } = await table.update(row).eq("id", input.id).select("id");
    if (error) return { error: dbError(error) };
    if (!data?.length) return { error: ZERO_ROWS };
  } else {
    const { data, error } = await table.insert(row).select("id");
    if (error) return { error: dbError(error) };
    if (!data?.length) return { error: ZERO_ROWS };
  }
  refresh();
  return { ok: true, message: row.is_published ? "Saved and published. Members can see it now." : "Saved as a draft. Only the team can see it." };
}

export async function setAnnouncementFlag(id: string, field: "is_pinned" | "is_published", value: boolean): Promise<ContentResult> {
  const g = await staff();
  if ("error" in g) return { error: g.error };
  if (typeof id !== "string" || !ID.test(id)) return { error: GONE };
  if (field !== "is_pinned" && field !== "is_published") return { error: friendlyError("choice_required") };
  const { data, error } = await g.viewer.supabase.from("announcements").update({ [field]: value === true }).eq("id", id).select("id");
  if (error) return { error: dbError(error) };
  if (!data?.length) return { error: ZERO_ROWS };
  refresh();
  const message = field === "is_published" ? (value ? "Published. Members can see it now." : "Hidden. It's a draft again.") : value ? "Pinned to the top." : "Unpinned.";
  return { ok: true, message };
}

export async function deleteAnnouncement(id: string): Promise<ContentResult> {
  const g = await staff();
  if ("error" in g) return { error: g.error };
  if (typeof id !== "string" || !ID.test(id)) return { error: GONE };
  const { data, error } = await g.viewer.supabase.from("announcements").delete().eq("id", id).select("id");
  if (error) return { error: dbError(error) };
  if (!data?.length) return { error: GONE };
  refresh();
  return { ok: true, message: "Announcement deleted." };
}

/* ---------- Learning picks ---------- */

export type LearningInput = { id?: string; title: string; summary: string; url: string; topic: string; level: string; is_published: boolean };

export async function saveLearning(input: LearningInput): Promise<ContentResult> {
  const g = await staff();
  if ("error" in g) return { error: g.error };
  const title = str(input?.title, 300), summary = str(input?.summary, 1000), url = str(input?.url, 1000);
  const topic = str(input?.topic, 200).replace(/\s+/g, " "), level = str(input?.level, 40);
  const fieldErrors = checkLearning({ title, url, level });
  if (summary.length > SUMMARY_MAX) fieldErrors.summary = `Keep the summary to ${SUMMARY_MAX} characters or fewer.`;
  if (topic.length > TOPIC_MAX) fieldErrors.topic = `Keep the topic to ${TOPIC_MAX} characters or fewer.`;
  if (hasErrors(fieldErrors)) return { fieldErrors, error: "Please check the highlighted fields." };
  const row = {
    title, summary: summary || null, url, topic: topic || null,
    level: (LEVELS as string[]).includes(level) ? (level as LearningLevel) : null, is_published: input.is_published === true,
  };
  const table = g.viewer.supabase.from("learnings");

  if (input.id !== undefined) {
    if (typeof input.id !== "string" || !ID.test(input.id)) return { error: GONE };
    const { data, error } = await table.update(row).eq("id", input.id).select("id");
    if (error) return { error: dbError(error) };
    if (!data?.length) return { error: ZERO_ROWS };
  } else {
    /* New picks go to the end of the list. */
    const { data: last } = await table.select("sort_order").order("sort_order", { ascending: false }).limit(1);
    const sort_order = (typeof last?.[0]?.sort_order === "number" ? last[0].sort_order : 0) + 10;
    let res = await table.insert({ ...row, sort_order }).select("id");
    if (res.error?.code === "42501") res = await table.insert(row).select("id"); // in case sort_order isn't writable on insert
    if (res.error) return { error: dbError(res.error) };
    if (!res.data?.length) return { error: ZERO_ROWS };
  }
  refresh();
  return { ok: true, message: row.is_published ? "Saved and published. Members can see it now." : "Saved as a draft. Only the team can see it." };
}

export async function setLearningPublished(id: string, value: boolean): Promise<ContentResult> {
  const g = await staff();
  if ("error" in g) return { error: g.error };
  if (typeof id !== "string" || !ID.test(id)) return { error: GONE };
  const { data, error } = await g.viewer.supabase.from("learnings").update({ is_published: value === true }).eq("id", id).select("id");
  if (error) return { error: dbError(error) };
  if (!data?.length) return { error: ZERO_ROWS };
  refresh();
  return { ok: true, message: value ? "Published. Members can see it now." : "Hidden. It's a draft again." };
}

/** Swaps the pick with its neighbour. Two updates; if the two share a sort_order, the whole list is renumbered. */
export async function moveLearning(id: string, direction: "up" | "down"): Promise<ContentResult> {
  const g = await staff();
  if ("error" in g) return { error: g.error };
  if (typeof id !== "string" || !ID.test(id) || (direction !== "up" && direction !== "down")) return { error: GONE };
  const table = g.viewer.supabase.from("learnings");
  const { data: rows, error } = await table.select("id, sort_order, title").order("sort_order").order("title");
  if (error) return { error: dbError(error) };
  const list = (rows ?? []) as { id: string; sort_order: number }[];
  const i = list.findIndex((r) => String(r.id) === id);
  if (i < 0) return { error: GONE };
  const j = direction === "up" ? i - 1 : i + 1;
  if (j < 0 || j >= list.length) return { ok: true, message: direction === "up" ? "It's already first." : "It's already last." };

  const a = list[i], b = list[j];
  let changes: { id: string; sort_order: number }[];
  if (a.sort_order !== b.sort_order) {
    changes = [{ id: a.id, sort_order: b.sort_order }, { id: b.id, sort_order: a.sort_order }];
  } else {
    const order = [...list];
    [order[i], order[j]] = [order[j], order[i]];
    changes = order.map((r, k) => ({ id: r.id, sort_order: (k + 1) * 10 })).filter((c, k) => order[k].sort_order !== c.sort_order);
  }
  for (const c of changes) {
    const { data, error: e } = await table.update({ sort_order: c.sort_order }).eq("id", c.id).select("id");
    if (e) return { error: dbError(e) };
    if (!data?.length) return { error: ZERO_ROWS };
  }
  refresh();
  return { ok: true, message: direction === "up" ? "Moved up." : "Moved down." };
}

export async function deleteLearning(id: string): Promise<ContentResult> {
  const g = await staff();
  if ("error" in g) return { error: g.error };
  if (typeof id !== "string" || !ID.test(id)) return { error: GONE };
  const { data, error } = await g.viewer.supabase.from("learnings").delete().eq("id", id).select("id");
  if (error) return { error: dbError(error) };
  if (!data?.length) return { error: GONE };
  refresh();
  return { ok: true, message: "Learning pick deleted." };
}

/* ---------- Member section switches ---------- */

export async function setSectionSwitch(slug: string, on: boolean): Promise<ContentResult> {
  const g = await staff();
  if ("error" in g) return { error: g.error };
  if (!(MEMBER_SLUGS as readonly string[]).includes(slug)) return { error: friendlyError("page_not_found") };
  const { error } = await g.viewer.supabase.rpc("set_page_visibility", { p_slug: slug, p_visible: on === true });
  if (error) return { error: friendlyError(error) };
  updateTag(SITE_PAGES_TAG); // immediate expiry from a server action (revalidateTag's one-argument form is deprecated in this Next)
  refresh();
  return { ok: true, message: on ? "Switched on." : "Switched off." };
}
