/* Announcements and learnings: the row shapes, the same checks the database makes (so forms can explain a problem
   before saving), and small helpers. Pure: no Supabase imports, so it can be tested with node. */

export type Announcement = {
  id: string; title: string; body: string; link: string | null;
  is_pinned: boolean; is_published: boolean; published_at: string | null; created_at: string;
};
export type LearningLevel = "beginner" | "intermediate" | "advanced";
export type LearningItem = {
  id: string; title: string; summary: string | null; url: string; topic: string | null;
  level: LearningLevel | null; is_published: boolean; sort_order: number;
};
export type RankingRow = { place: number; username: string; points: number };

export const LEVELS: LearningLevel[] = ["beginner", "intermediate", "advanced"];
export const LEVEL_LABEL: Record<LearningLevel, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };
/** Hosts a learning link may point to (the database allows only these, and their subdomains where noted). */
export const LEARNING_HOSTS = ["builder.aws.com", "skillbuilder.aws", "explore.skillbuilder.aws", "aws.amazon.com", "docs.aws.amazon.com"];
export const BUILDER_ID_URL = "https://aws.amazon.com/id/builder/";

/** https:// link or an internal /path; empty is allowed (no link). */
export function announcementLinkOk(link: string): boolean {
  const l = link.trim();
  if (!l) return true;
  if (l.startsWith("/")) return /^\/[A-Za-z0-9\-._~/?#=&%]*$/.test(l) && !l.startsWith("//");
  try { return new URL(l).protocol === "https:"; } catch { return false; }
}

export function learningUrlOk(url: string): boolean {
  try {
    const u = new URL(url.trim());
    return u.protocol === "https:" && LEARNING_HOSTS.includes(u.hostname.toLowerCase());
  } catch { return false; }
}

export type FieldErrors = Partial<Record<string, string>>;

export function checkAnnouncement(v: { title: string; body: string; link: string }): FieldErrors {
  const e: FieldErrors = {};
  const t = v.title.trim(), b = v.body.trim();
  if (t.length < 3 || t.length > 120) e.title = "Use a title of 3 to 120 characters.";
  if (b.length < 1 || b.length > 2000) e.body = "Write the announcement in up to 2,000 characters.";
  if (!announcementLinkOk(v.link)) e.link = "Use a link that starts with https:// or a page on this site that starts with /.";
  return e;
}

export function checkLearning(v: { title: string; url: string; level: string }): FieldErrors {
  const e: FieldErrors = {};
  const t = v.title.trim();
  if (t.length < 3 || t.length > 160) e.title = "Use a title of 3 to 160 characters.";
  if (!learningUrlOk(v.url)) e.url = `Use an https:// link on one of these sites: ${LEARNING_HOSTS.join(", ")}.`;
  if (v.level && !LEVELS.includes(v.level as LearningLevel)) e.level = "Choose beginner, intermediate or advanced.";
  return e;
}

/** Pinned first, then newest published first. */
export const sortAnnouncements = (a: Announcement[]) =>
  [...a].sort((x, y) => Number(y.is_pinned) - Number(x.is_pinned) || (y.published_at ?? y.created_at).localeCompare(x.published_at ?? x.created_at));

/** Member sections and where they live. The rpc member_sections() says which are open (switched on AND something
    published); members see only open ones (others are 404 and absent from every menu). Admins and leaders see all
    six rows in /admin with their switches. */
export const MEMBER_PAGES = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard", slug: null },
  { key: "announcements", label: "Announcements", href: "/dashboard/announcements", slug: "announcements" },
  { key: "learnings", label: "Learnings", href: "/dashboard/learnings", slug: "learnings" },
  { key: "quizzes", label: "Quizzes", href: "/dashboard/quizzes", slug: "quizzes" },
  { key: "challenges", label: "Challenges", href: "/dashboard/challenges", slug: "challenges" },
  { key: "blogs", label: "Blogs", href: "/dashboard/blogs", slug: "blogs" },
  { key: "ranking", label: "Ranking", href: "/dashboard/ranking", slug: "ranking" },
] as const;
export type MemberPageKey = (typeof MEMBER_PAGES)[number]["key"];

export type Section = { slug: string; label: string; is_open: boolean; is_switched_on: boolean; has_content: boolean; is_ready: boolean };

/** Defensive parser for rpc member_sections(). Anything odd → [] (nothing open; the dashboard still works). */
export function parseSections(raw: unknown): Section[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((r) => {
    if (!r || typeof r !== "object") return [];
    const o = r as Record<string, unknown>;
    if (typeof o.slug !== "string" || !/^[a-z][a-z-]{1,29}$/.test(o.slug)) return [];
    const b = (k: string) => o[k] === true;
    return [{ slug: o.slug, label: typeof o.label === "string" ? o.label : o.slug, is_open: b("is_open"), is_switched_on: b("is_switched_on"), has_content: b("has_content"), is_ready: b("is_ready") }];
  });
}

export const openSlugs = (sections: Section[]) => sections.filter((s) => s.is_open).map((s) => s.slug);
export const isOpen = (sections: Section[], slug: string) => sections.some((s) => s.slug === slug && s.is_open);

/** Sidebar / phone-bar items for a member: Dashboard plus the open sections, in MEMBER_PAGES order. */
export function memberNav(open: string[]) {
  return MEMBER_PAGES.filter((p) => p.slug === null || open.includes(p.slug));
}

/** The one plain status line for each section in the admin list. */
export function sectionStatus(s: Section): string {
  if (!s.is_ready) return "Not built yet";
  if (!s.is_switched_on) return "Off";
  if (!s.has_content) return "On, but hidden until something is published";
  return "Members can see this";
}
