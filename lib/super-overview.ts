/* The Super admin area (/super): one database call, super_admin_overview(), read with the viewer's own client, so
   the database decides who may see it. parseOverview never throws: a reply with the wrong shape gives null and the
   page says it couldn't load. Pure helpers (tested in super-overview.test.ts) turn the reply into plain words:
   a page's state, what visitors will see after a switch, and the short "Set up next" list of real gaps. */
import type { Viewer } from "./auth";
import { isRole, type Role } from "./leaders.ts";
import { MEMBER_SLUGS, PAGE_HREF } from "./pages.ts";

export type SuperPage = {
  slug: string; label: string; isVisible: boolean; isReady: boolean; alwaysOn: boolean; updatedAt: string | null;
  /** null for website pages (they have no content of their own to count). */
  hasContent: boolean | null;
};
export type SuperTeamPerson = { id: string; name: string; username: string | null; role: Role; hasAuthenticator: boolean; lastActiveAt: string | null };
export type WeekCount = { weekStartsOn: string; members: number };
export type ContentCount = { published: number; drafts: number };
export type SuperOverview = {
  members: { total: number; unfinished: number; joined7: number; joined30: number; active7: number };
  joinedByWeek: WeekCount[];
  team: SuperTeamPerson[];
  pages: SuperPage[];
  content: { announcements: ContentCount; learnings: ContentCount };
};

/* ---------- parsing ---------- */

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === "object" && !Array.isArray(v);
const count = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.floor(v) : null);
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const date = (v: unknown): string | null => { const s = str(v); return s && Number.isFinite(Date.parse(s)) ? s : null; };
const SLUG = /^[a-z][a-z-]{1,29}$/;

function parsePage(v: unknown): SuperPage | null {
  if (!isObj(v)) return null;
  const slug = str(v.slug);
  if (!slug || !SLUG.test(slug)) return null;
  return {
    slug, label: str(v.label) ?? slug,
    isVisible: v.is_visible === true, isReady: v.is_ready === true, alwaysOn: v.always_on === true,
    updatedAt: date(v.updated_at), hasContent: typeof v.has_content === "boolean" ? v.has_content : null,
  };
}

function parsePerson(v: unknown): SuperTeamPerson | null {
  if (!isObj(v)) return null;
  const id = str(v.id);
  if (!id || !isRole(v.role)) return null;
  return { id, name: str(v.name) ?? (str(v.username) ? `@${str(v.username)}` : "No name yet"), username: str(v.username), role: v.role, hasAuthenticator: v.has_authenticator === true, lastActiveAt: date(v.last_active_at) };
}

function parseContent(v: unknown): ContentCount | null {
  if (!isObj(v)) return null;
  const published = count(v.published), drafts = count(v.drafts);
  return published === null || drafts === null ? null : { published, drafts };
}

/** The rpc's jsonb reply, checked. Any missing or odd part of the frame → null; odd rows inside a list are dropped. */
export function parseOverview(json: unknown): SuperOverview | null {
  try {
    if (!isObj(json) || !isObj(json.members) || !Array.isArray(json.joined_by_week) || !Array.isArray(json.team) || !Array.isArray(json.pages) || !isObj(json.content)) return null;
    const m = json.members;
    const nums = [m.total, m.unfinished, m.joined_last_7_days, m.joined_last_30_days, m.active_last_7_days].map(count);
    if (nums.some((x) => x === null)) return null;
    const [total, unfinished, joined7, joined30, active7] = nums as number[];
    const announcements = parseContent(json.content.announcements);
    const learnings = parseContent(json.content.learnings);
    if (!announcements || !learnings) return null;
    const joinedByWeek = json.joined_by_week
      .map((w) => (isObj(w) && date(w.week_starts_on) && count(w.members) !== null ? { weekStartsOn: date(w.week_starts_on)!, members: count(w.members)! } : null))
      .filter((w): w is WeekCount => !!w)
      .sort((a, b) => Date.parse(a.weekStartsOn) - Date.parse(b.weekStartsOn));
    return {
      members: { total, unfinished, joined7, joined30, active7 },
      joinedByWeek,
      team: json.team.map(parsePerson).filter((p): p is SuperTeamPerson => !!p),
      pages: json.pages.map(parsePage).filter((p): p is SuperPage => !!p),
      content: { announcements, learnings },
    };
  } catch {
    return null;
  }
}

/* ---------- plain words ---------- */

export type PageState = "live" | "off" | "empty" | "not_built";
export const PAGE_STATE_TEXT: Record<PageState, string> = {
  live: "Live",
  off: "Off",
  empty: "On but empty, so members can't see it",
  not_built: "Not built yet",
};

/** Home is always live. A page that isn't built is "not built" whatever its switch says. */
export function pageState(p: Pick<SuperPage, "isVisible" | "isReady" | "alwaysOn" | "hasContent">): PageState {
  if (p.alwaysOn) return "live";
  if (!p.isReady) return "not_built";
  if (!p.isVisible) return "off";
  return p.hasContent === false ? "empty" : "live";
}

export type PageGroup = "website" | "member";
/** Website pages are the ones in PAGE_HREF; member pages and any slug we don't know go to the member area. */
export const pageGroup = (slug: string): PageGroup =>
  Object.prototype.hasOwnProperty.call(PAGE_HREF, slug) && !(MEMBER_SLUGS as readonly string[]).includes(slug) ? "website" : "member";

/** What switching a page on (true) or off (false) means for the people who use it. */
export function switchEffect(p: Pick<SuperPage, "slug" | "label" | "hasContent">, on: boolean): string {
  if (pageGroup(p.slug) === "website") {
    return on ? `Visitors will see ${p.label} in the menu.` : `Visitors will no longer see ${p.label}. Its address will show "page not found".`;
  }
  if (!on) return `Members will no longer see ${p.label}.`;
  return p.hasContent === false
    ? `${p.label} will be on, but members will only see it once something is published in it.`
    : `Members will see ${p.label} in their menu.`;
}

export type SuperTab = "overview" | "pages" | "members" | "content" | "activity";
export type SetUpItem = { key: string; text: string; tab: SuperTab; action: string };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Only real gaps: someone on the team without an authenticator app, a page that's on but empty, unpublished drafts. */
export function setUpNext(o: Pick<SuperOverview, "team" | "pages" | "content">): SetUpItem[] {
  const out: SetUpItem[] = [];
  for (const p of o.team) {
    if (p.role !== "member" && !p.hasAuthenticator) {
      out.push({ key: `auth-${p.id}`, text: `${p.name} hasn't set up the authenticator app yet, so they can't open the team pages.`, tab: "members", action: "See the team" });
    }
  }
  for (const p of o.pages) {
    if (pageState(p) === "empty") {
      const own = p.slug === "announcements" || p.slug === "learnings";
      out.push({ key: `empty-${p.slug}`, text: `${p.label} is on but has nothing published, so members can't see it.`, tab: own ? "content" : "pages", action: own ? "Add something" : "See pages" });
    }
  }
  const { announcements, learnings } = o.content;
  if (announcements.drafts > 0) out.push({ key: "ann-drafts", text: `${plural(announcements.drafts, "announcement draft is", "announcement drafts are")} not published yet.`, tab: "content", action: "Review drafts" });
  if (learnings.drafts > 0) out.push({ key: "learn-drafts", text: `${plural(learnings.drafts, "learning pick is", "learning picks are")} still a draft.`, tab: "content", action: "Review drafts" });
  return out;
}

const SHORT_MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];
/** "8 Dec" for a week starting on 8 December (the date as the database wrote it, no time zone shift). */
export function weekLabel(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso);
  if (!m) return "";
  return `${Number(m[3])} ${SHORT_MONTH[Number(m[2]) - 1] ?? ""}`.trim();
}

/* ---------- loader (server only) ---------- */

export async function loadSuperOverview(viewer: Pick<Viewer, "supabase">): Promise<SuperOverview | null> {
  try {
    const { data, error } = await viewer.supabase.rpc("super_admin_overview").abortSignal(AbortSignal.timeout(6000));
    return error ? null : parseOverview(data);
  } catch {
    return null;
  }
}
/** The name the brief asked for. */
export const loadOverview = loadSuperOverview;

const TZ = "Asia/Kolkata";
/** "26 Dec 2026" in India time, as the rest of the team pages write dates. */
export const saDay = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: TZ });
