/* Admin and Community Leader overview: what needs doing, member numbers, joins per month, learning progress, the team,
   and who may do what. Pure helpers first (tested in team.test.ts), then one loader that uses the viewer's own client,
   so the database's rules apply. A read that fails leaves its block out; nothing is made up. */
import type { Section } from "./content.ts";
import type { Role } from "./leaders.ts";

export type MonthCount = { key: string; label: string; count: number };
export type TodoItem = { key: string; text: string; href: string; action: string };
export type TeamPerson = { id: string; name: string; username: string | null; role: Role };
export type LearningUse = { started: number; done: number; people: number };
export type TeamAnnouncement = { id: string; title: string; publishedAt: string | null };

export type TeamData = {
  members: { total: number; joined30: number; active30: number } | null;
  joins: MonthCount[] | null;
  todo: TodoItem[] | null;
  learning: LearningUse | null;
  announcements: TeamAnnouncement[] | null;
  team: TeamPerson[] | null;
};

const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];

/** Joins per calendar month (India time) for the 12 months ending with the current one, oldest first. */
export function monthlyJoins(dates: string[], now: number): MonthCount[] {
  const ist = (t: number) => new Date(t + 5.5 * 3600 * 1000);
  const cur = ist(now);
  const months: MonthCount[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(Date.UTC(cur.getUTCFullYear(), cur.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    months.push({ key, label: MONTH[d.getUTCMonth()] + (d.getUTCMonth() === 0 || i === 11 ? ` ${d.getUTCFullYear()}` : ""), count: 0 });
  }
  const at = new Map(months.map((m, i) => [m.key, i]));
  for (const s of dates) {
    const t = Date.parse(s);
    if (!Number.isFinite(t)) continue;
    const d = ist(t);
    const i = at.get(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
    if (i !== undefined) months[i].count++;
  }
  return months;
}

const CONTENT_TAB: Record<string, string> = { announcements: "announcements", learnings: "learnings" };
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The short list of things an admin can act on now. Empty when all is in order. */
export function todoItems(a: { announcementDrafts: number; learningDrafts: number; sections: Section[] }): TodoItem[] {
  const out: TodoItem[] = [];
  if (a.announcementDrafts > 0) out.push({ key: "ann-drafts", text: `${plural(a.announcementDrafts, "announcement is", "announcements are")} saved as a draft and not published yet.`, href: "/admin?tab=announcements", action: "Open announcements" });
  if (a.learningDrafts > 0) out.push({ key: "learn-drafts", text: `${plural(a.learningDrafts, "learning pick is", "learning picks are")} saved as a draft and not published yet.`, href: "/admin?tab=learnings", action: "Open learnings" });
  for (const s of a.sections) {
    if (s.is_switched_on && !s.has_content && s.is_ready) {
      const tab = CONTENT_TAB[s.slug];
      out.push({ key: `empty-${s.slug}`, text: `${s.label} is switched on but has nothing published, so members can't see it yet.`, href: tab ? `/admin?tab=${tab}` : "/admin?tab=sections", action: tab ? `Add to ${s.label.toLowerCase()}` : "Open sections" });
    } else if (!s.is_switched_on && s.has_content && s.is_ready) {
      out.push({ key: `off-${s.slug}`, text: `${s.label} has published items but is switched off, so members can't see it.`, href: "/admin?tab=sections", action: "Open sections" });
    }
  }
  return out;
}

/** learning_progress rows → counts. Returns null when the rows look like the viewer's own only (then the database
    doesn't let the team read everyone's progress, and a count would be wrong). */
export function learningUse(raw: unknown, viewerId: string): LearningUse | null {
  if (!Array.isArray(raw)) return null;
  let started = 0, done = 0, others = false;
  const people = new Set<string>();
  for (const r of raw) {
    if (!r || typeof r !== "object") continue;
    const o = r as Record<string, unknown>;
    const who = typeof o.user_id === "string" ? o.user_id : null;
    if (!who) return null;
    if (who !== viewerId) others = true;
    const status = o.status ?? (o.done_at ? "done" : o.started_at ? "started" : null);
    if (status === "done") done++; else if (status === "started") started++; else continue;
    people.add(who);
  }
  return others ? { started, done, people: people.size } : null;
}

/* ---------- who may do what (the same rules the database applies) ---------- */

export const ACCESS_ROLES: Role[] = ["member", "admin", "leader", "super_admin"];
export const ACCESS: { what: string; who: Role[] }[] = [
  { what: "See their own dashboard and profile", who: ["member", "admin", "leader", "super_admin"] },
  { what: "See every member and their details", who: ["admin", "leader", "super_admin"] },
  { what: "Write, publish and delete announcements and learnings", who: ["admin", "leader", "super_admin"] },
  { what: "Switch the six member sections on or off", who: ["admin", "leader", "super_admin"] },
  { what: "Make a member an Admin, or an Admin a member again", who: ["leader", "super_admin"] },
  { what: "Remove member accounts", who: ["leader", "super_admin"] },
  { what: "Switch public website pages on or off", who: ["leader", "super_admin"] },
  { what: "Read the activity log", who: ["leader", "super_admin"] },
  { what: "Give or take away Community Leader and Super admin", who: ["super_admin"] },
  { what: "Change someone else's profile", who: [] },
];

/* ---------- loader (server only) ---------- */

type Supa = { from: (t: string) => any }; // eslint-disable-line @typescript-eslint/no-explicit-any
const DAY = 24 * 60 * 60 * 1000;

export async function loadTeamData(supabase: Supa, opts: { viewerId: string; sections: Section[]; withTeam: boolean; now?: number }): Promise<TeamData> {
  const now = opts.now ?? Date.now();
  const since30 = new Date(now - 30 * DAY).toISOString();
  const since12m = new Date(now - 366 * DAY).toISOString();
  const head = { count: "exact" as const, head: true };
  const safe = <T,>(p: PromiseLike<T>): Promise<T | null> => Promise.resolve(p).then((r) => r, () => null);
  const [all, joined, active, joinRows, annDrafts, learnDrafts, progress, anns, roles] = await Promise.all([
    safe(supabase.from("profiles").select("id", head)),
    safe(supabase.from("profiles").select("id", head).gte("created_at", since30)),
    safe(supabase.from("profiles").select("id", head).gte("last_active_at", since30)),
    safe(supabase.from("profiles").select("created_at").gte("created_at", since12m).limit(20000)),
    safe(supabase.from("announcements").select("id", head).eq("is_published", false)),
    safe(supabase.from("learnings").select("id", head).eq("is_published", false)),
    safe(supabase.from("learning_progress").select("*").limit(20000)),
    safe(supabase.from("announcements").select("id, title, published_at").eq("is_published", true).order("published_at", { ascending: false }).limit(3)),
    opts.withTeam ? safe(supabase.from("user_roles").select("user_id, role").neq("role", "member")) : Promise.resolve(null),
  ]);
  type R = { data?: unknown; count?: number | null; error?: unknown } | null;
  const ok = (r: R) => !!r && !r.error;
  const cnt = (r: R) => (r?.count ?? 0);

  let team: TeamPerson[] | null = null;
  if (opts.withTeam && ok(roles as R)) {
    const rows = ((roles as R)!.data ?? []) as { user_id: string; role: Role }[];
    const ids = rows.map((r) => r.user_id);
    const prof = ids.length ? await safe(supabase.from("profiles").select("id, full_name, username").in("id", ids)) as R : { data: [] };
    if (ok(prof)) {
      const byId = new Map(((prof!.data ?? []) as { id: string; full_name: string | null; username: string | null }[]).map((p) => [p.id, p]));
      const order: Role[] = ["super_admin", "leader", "admin"];
      team = rows.map((r) => ({ id: r.user_id, role: r.role, name: byId.get(r.user_id)?.full_name || "No name yet", username: byId.get(r.user_id)?.username ?? null }))
        .sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role) || a.name.localeCompare(b.name));
    }
  }

  return {
    members: ok(all as R) && ok(joined as R) && ok(active as R) ? { total: cnt(all as R), joined30: cnt(joined as R), active30: cnt(active as R) } : null,
    joins: ok(joinRows as R) ? monthlyJoins((((joinRows as R)!.data ?? []) as { created_at: string }[]).map((r) => r.created_at), now) : null,
    todo: ok(annDrafts as R) && ok(learnDrafts as R) ? todoItems({ announcementDrafts: cnt(annDrafts as R), learningDrafts: cnt(learnDrafts as R), sections: opts.sections }) : null,
    learning: ok(progress as R) ? learningUse((progress as R)!.data, opts.viewerId) : null,
    announcements: ok(anns as R) ? (((anns as R)!.data ?? []) as { id: string; title: string; published_at: string | null }[]).map((a) => ({ id: a.id, title: a.title, publishedAt: a.published_at })) : null,
    team,
  };
}
