/* Community Leader dashboard (/leaders) and the admin area (/admin): roles, member search and paging, page switches,
   and plain-words lines for the activity log. The database decides every permission; these helpers only shape data
   and text. Pure helpers come first (tested in leaders.test.ts); the loaders at the end read Supabase with the
   signed-in person's own client. */
import type { Viewer } from "./auth";

export type Role = "member" | "admin" | "leader" | "super_admin";
export const ROLES: Role[] = ["member", "admin", "leader", "super_admin"];
export const ROLE_LABEL: Record<Role, string> = { member: "Member", admin: "Admin", leader: "Community Leader", super_admin: "Super admin" };

/* One place for "who may do what" on screen. The database checks the same rules again. */
/** Admin, Community Leader or Super admin: opens /admin, stays out of the ranking. */
export const isTeam = (r: Role) => r !== "member";
/** Community Leader or Super admin: opens /leaders, changes roles, removes member accounts. Only the Super admin
    switches pages, in /super; Admins and Community Leaders have no page controls. */
export const canLead = (r: Role) => r === "leader" || r === "super_admin";
/** Only a Super admin gives or takes away Community Leader and Super admin. */
export const SUPER_ONLY: Role[] = ["leader", "super_admin"];

/** The roles this viewer may give someone who has `target` now (empty: they can't change this person's role). */
export function assignableRoles(viewer: Role, target: Role): Role[] {
  if (viewer === "super_admin") return ROLES;
  if (viewer === "leader") return SUPER_ONLY.includes(target) ? [] : ["member", "admin"];
  return [];
}
export const isRole = (v: unknown): v is Role => typeof v === "string" && (ROLES as string[]).includes(v);

export type Member = {
  id: string;
  fullName: string;
  username: string | null;
  email: string;
  role: Role;
  joinedAt: string; // ISO date
  lastActiveAt: string | null; // ISO date
};

/** One site_pages row. */
export type PageSwitch = { slug: string; label: string; visible: boolean; alwaysOn: boolean; ready: boolean };

/** One audit_log row, as the database stores it. */
export type Activity = {
  id: number | string;
  at: string;
  actorId: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  details: Record<string, unknown> | null;
};

export type Overview = { members: number; admins: number; leaders: number; superAdmins: number; joined30: number; onboarded: number; promo: number };

export const REMOVE_REASONS = [
  { value: "spam", label: "Spam" },
  { value: "abuse", label: "Abuse" },
  { value: "fake_account", label: "Fake account" },
  { value: "requested", label: "They asked us to" },
  { value: "other", label: "Other" },
] as const;
export type RemoveReason = (typeof REMOVE_REASONS)[number]["value"];
export const isRemoveReason = (v: unknown): v is RemoveReason => REMOVE_REASONS.some((r) => r.value === v);

export const PAGE_SIZE = 25;

/* ---------- role changes ---------- */

/** Why a role change can't be offered, or null when it can. The database checks again (super_admin_only, last_super_admin). */
export function roleChangeBlocked(current: Role, to: Role, viewer: Role, superCount: number): string | null {
  if (current === to) return "They already have this role.";
  if (!assignableRoles(viewer, current).includes(to)) return "Only a Super admin can give or take away this role.";
  if (current === "super_admin" && superCount <= 1) return "There must always be at least one Super admin.";
  return null;
}

/** True when a Supabase error carries this code in its message, code, details or hint. */
export function errorHasCode(err: unknown, code: string): boolean {
  if (!err) return false;
  const e = err as { message?: string; code?: string; details?: string; hint?: string };
  const parts = typeof err === "string" ? [err] : [e.message, e.code, e.details, e.hint];
  const re = new RegExp(`\\b${code}\\b`);
  return parts.some((p) => !!p && re.test(String(p)));
}

export const TARGET_NEEDS_AUTHENTICATOR = "They need to set up the authenticator app in their profile first, then try again.";

/* ---------- search, filter and paging ---------- */

export type MemberQuery = { q: string; role: Role | null; page: number };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** Reads ?q=, ?role= and ?page= safely. Anything odd falls back to "everyone, page 1". */
export function parseMemberQuery(sp: Record<string, string | string[] | undefined>): MemberQuery {
  const q = first(sp.q).replace(/\s+/g, " ").trim().slice(0, 80);
  const r = first(sp.role);
  const n = Number.parseInt(first(sp.page), 10);
  return { q, role: isRole(r) ? r : null, page: Number.isFinite(n) && n >= 1 ? Math.min(n, 10000) : 1 };
}

/** An ilike pattern that matches the text anywhere, with % _ and \ taken literally. */
export const likePattern = (q: string) => `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

/** The PostgREST or= filter for a search on name, username or email. The value is double-quoted so commas,
   dots and brackets can't break the filter; * (PostgREST's other wildcard) is dropped. */
export function memberSearchFilter(q: string): string {
  const pattern = likePattern(q.replace(/\*/g, ""));
  const quoted = `"${pattern.replace(/[\\"]/g, (c) => `\\${c}`)}"`;
  return ["full_name", "username", "email"].map((col) => `${col}.ilike.${quoted}`).join(",");
}

export type PageInfo = { page: number; pages: number; from: number; to: number; total: number };

/** Which rows a page shows, counted from 1 ("Showing 26–50 of 112"). */
export function pageInfo(page: number, total: number, size = PAGE_SIZE): PageInfo {
  const pages = Math.max(1, Math.ceil(total / size));
  const p = Math.min(Math.max(1, page), pages);
  return { page: p, pages, total, from: total ? (p - 1) * size + 1 : 0, to: Math.min(p * size, total) };
}

export const showingText = (i: PageInfo) =>
  i.total ? `Showing ${i.from}–${i.to} of ${i.total}` : "Showing 0 of 0";

/** A link to the same list with the search, filter and page kept. Page 1 and empty values are left out. */
export function listHref(base: string, q: MemberQuery, keep: Record<string, string> = {}): string {
  const sp = new URLSearchParams(keep);
  if (q.q) sp.set("q", q.q);
  if (q.role) sp.set("role", q.role);
  if (q.page > 1) sp.set("page", String(q.page));
  const s = sp.toString();
  return s ? `${base}?${s}` : base;
}

/* ---------- activity log ---------- */

const words = (s: string) => {
  const t = s.replace(/[._-]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
  return t ? t[0].toUpperCase() + t.slice(1) : "Something changed";
};

const pick = (d: Record<string, unknown>, ...keys: string[]) => {
  for (const k of keys) if (d[k] !== undefined && d[k] !== null && d[k] !== "") return d[k];
  return undefined;
};

const roleName = (v: unknown) => (isRole(v) ? ROLE_LABEL[v] : typeof v === "string" ? words(v) : null);
const reasonName = (v: unknown) => REMOVE_REASONS.find((r) => r.value === v)?.label.toLowerCase() ?? (typeof v === "string" ? words(v).toLowerCase() : null);

/** One sentence for the activity log. `names` maps user ids to names, `pageLabels` maps page slugs to labels.
 *  Actions from the database: role_changed {from,to}, page_shown, page_hidden, account_removed {reason},
 *  account_deleted_by_owner; any other action gets the plain default line. A deleted account has no name left, so it reads as "a deleted account". */
export function describeActivity(a: Activity, names: Record<string, string> = {}, pageLabels: Record<string, string> = {}): string {
  const d = a.details ?? {};
  const who = a.actorId ? names[a.actorId] ?? "A deleted account" : "A deleted account";
  const target = a.targetId ? names[a.targetId] ?? "a deleted account" : "a deleted account";
  const page = a.targetId ? pageLabels[a.targetId] ?? words(a.targetId) : "a page";
  switch (a.action) {
    case "role_changed": {
      const from = roleName(pick(d, "from"));
      const to = roleName(pick(d, "to"));
      return to ? `${who} changed ${target}'s role${from ? ` from ${from}` : ""} to ${to}.` : `${who} changed ${target}'s role.`;
    }
    case "page_shown":
    case "page_hidden":
      return `${who} switched ${page} ${a.action === "page_shown" ? "on" : "off"}.`;
    case "account_removed": {
      const why = reasonName(pick(d, "reason"));
      return `${who} removed ${target}'s account${why ? ` (reason: ${why})` : ""}.`;
    }
    case "account_deleted_by_owner":
      return a.actorId && names[a.actorId] ? `${names[a.actorId]} deleted their own account.` : "A member deleted their own account.";
    default: return `${who}: ${words(a.action)}.`;
  }
}

/* ---------- loaders (server only; each uses the viewer's own client, so the database's rules apply) ---------- */

type Supa = Viewer["supabase"];
type ProfileRow = { id: string; full_name: string | null; username: string | null; email: string | null; created_at: string; last_active_at: string | null };

const n = (c: number | null) => c ?? 0;

export async function loadOverview(supabase: Supa, now = Date.now()): Promise<Overview | null> {
  const since = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();
  const head = { count: "exact" as const, head: true };
  const [all, admins, leaders, supers, joined, onboarded, promo] = await Promise.all([
    supabase.from("profiles").select("id", head),
    supabase.from("user_roles").select("user_id", head).eq("role", "admin"),
    supabase.from("user_roles").select("user_id", head).eq("role", "leader"),
    supabase.from("user_roles").select("user_id", head).eq("role", "super_admin"),
    supabase.from("profiles").select("id", head).gte("created_at", since),
    supabase.from("profiles").select("id", head).not("onboarded_at", "is", null),
    supabase.from("profiles").select("id", head).eq("promo_opt_in", true),
  ]);
  if ([all, admins, leaders, supers, joined, onboarded, promo].some((r) => r.error)) return null;
  /* People without a team role are Members, whether or not they have a user_roles row. */
  return {
    members: Math.max(0, n(all.count) - n(admins.count) - n(leaders.count) - n(supers.count)),
    admins: n(admins.count), leaders: n(leaders.count), superAdmins: n(supers.count), joined30: n(joined.count), onboarded: n(onboarded.count), promo: n(promo.count),
  };
}

export async function countMembers(supabase: Supa): Promise<number | null> {
  const { count, error } = await supabase.from("profiles").select("id", { count: "exact", head: true });
  return error ? null : n(count);
}

export type MemberList = { members: Member[]; info: PageInfo; failed: boolean };

/** One page of members, newest first, with the search and role filter applied in the database. */
export async function loadMembers(supabase: Supa, mq: MemberQuery): Promise<MemberList> {
  /* Admins and leaders are few, so their ids are read first; everyone else is a Member. */
  const { data: staff, error: staffErr } = await supabase.from("user_roles").select("user_id, role").neq("role", "member");
  if (staffErr) return { members: [], info: pageInfo(1, 0), failed: true };
  const roleOf = new Map<string, Role>((staff ?? []).filter((r) => isRole(r.role)).map((r) => [r.user_id as string, r.role as Role]));

  const fromRow = (mq.page - 1) * PAGE_SIZE;
  let query = supabase.from("profiles")
    .select("id, full_name, username, email, created_at, last_active_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .order("id", { ascending: true })
    .range(fromRow, fromRow + PAGE_SIZE - 1);
  if (mq.q) query = query.or(memberSearchFilter(mq.q));
  if (mq.role) {
    const ids = [...roleOf].filter(([, r]) => r !== "member").map(([id]) => id);
    if (mq.role === "member") {
      if (ids.length) query = query.not("id", "in", `(${ids.join(",")})`);
    } else {
      const want = [...roleOf].filter(([, r]) => r === mq.role).map(([id]) => id);
      if (!want.length) return { members: [], info: pageInfo(1, 0), failed: false };
      query = query.in("id", want);
    }
  }
  const { data, count, error } = await query;
  if (error) {
    /* A page past the end (PGRST103) is shown as empty with the right total, not as a failure. */
    if (error.code === "PGRST103") return { members: [], info: { ...pageInfo(mq.page, n(count)), page: mq.page, from: 0, to: 0 }, failed: false };
    return { members: [], info: pageInfo(1, 0), failed: true };
  }
  const rows = (data ?? []) as ProfileRow[];
  return {
    failed: false,
    info: pageInfo(mq.page, n(count)),
    members: rows.map((p) => ({
      id: p.id, fullName: p.full_name || "No name yet", username: p.username, email: p.email ?? "",
      role: roleOf.get(p.id) ?? "member", joinedAt: p.created_at, lastActiveAt: p.last_active_at,
    })),
  };
}

export async function loadPages(supabase: Supa): Promise<PageSwitch[] | null> {
  const { data, error } = await supabase.from("site_pages")
    .select("slug, label, is_visible, always_on, is_ready, sort_order").order("sort_order");
  if (error) return null;
  return (data ?? []).map((p) => ({ slug: p.slug, label: p.label, visible: !!p.is_visible, alwaysOn: !!p.always_on, ready: !!p.is_ready }));
}

export type ActivityLine = { id: string; at: string; text: string };

/** The last 50 changes, newest first, with people's names filled in. */
export async function loadActivity(supabase: Supa, pages: PageSwitch[] | null): Promise<ActivityLine[] | null> {
  const { data, error } = await supabase.from("audit_log").select("id, at, actor_id, action, target_type, target_id, details").order("at", { ascending: false }).limit(50);
  if (error) return null;
  const rows: Activity[] = (data ?? []).map((r) => ({
    id: r.id, at: r.at, actorId: r.actor_id, action: String(r.action ?? ""), targetType: r.target_type, targetId: r.target_id == null ? null : String(r.target_id),
    details: r.details && typeof r.details === "object" ? (r.details as Record<string, unknown>) : null,
  }));
  const uuid = /^[0-9a-f-]{36}$/i;
  const ids = [...new Set(rows.flatMap((r) => [r.actorId, r.targetType === "page" ? null : r.targetId]).filter((x): x is string => !!x && uuid.test(x)))];
  const names: Record<string, string> = {};
  if (ids.length) {
    const { data: people } = await supabase.from("profiles").select("id, full_name, username").in("id", ids);
    for (const p of people ?? []) names[p.id] = p.full_name || (p.username ? `@${p.username}` : "A member");
  }
  const labels = Object.fromEntries((pages ?? []).map((p) => [p.slug, p.label]));
  return rows.map((r) => ({ id: String(r.id), at: r.at, text: describeActivity(r, names, labels) }));
}
