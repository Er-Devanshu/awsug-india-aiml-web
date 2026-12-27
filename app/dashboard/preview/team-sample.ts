/* SAMPLE DATA for the Admin and Leaders previews. Every name says "Sample"; nothing here is a real member, post or
   count, and nothing reads the database. Served only where previewAllowed() is true. */
import type { Announcement, LearningItem, Section } from "@/lib/content";
import { pageInfo, type ActivityLine, type Member, type MemberList, type Overview, type PageSwitch, type Role } from "@/lib/leaders";
import { monthlyJoins, todoItems, type TeamData } from "@/lib/team";
import { SAMPLE_ANNOUNCEMENTS } from "./sample";

export const SAMPLE_NOW = Date.parse("2026-12-27T10:00:00+05:30");
const day = (d: string) => `${d}T10:00:00+05:30`;

export const SAMPLE_SECTIONS: Section[] = [
  { slug: "announcements", label: "Announcements", is_open: true, is_switched_on: true, has_content: true, is_ready: true },
  { slug: "learnings", label: "Learnings", is_open: false, is_switched_on: true, has_content: false, is_ready: true },
  { slug: "ranking", label: "Ranking", is_open: false, is_switched_on: false, has_content: true, is_ready: true },
  { slug: "quizzes", label: "Quizzes", is_open: false, is_switched_on: false, has_content: false, is_ready: false },
  { slug: "challenges", label: "Challenges", is_open: false, is_switched_on: false, has_content: false, is_ready: false },
  { slug: "blogs", label: "Blogs", is_open: false, is_switched_on: false, has_content: false, is_ready: false },
];

const joinDates = (() => {
  const per = [2, 3, 1, 4, 6, 5, 8, 7, 11, 9, 14, 6]; // Jan … Dec 2026, sample only
  const out: string[] = [];
  per.forEach((c, m) => { for (let i = 0; i < c; i++) out.push(day(`2026-${String(m + 1).padStart(2, "0")}-${String(3 + i).padStart(2, "0")}`)); });
  return out;
})();

const ROLE_AT: Role[] = ["super_admin", "leader", "leader", "admin", "admin"];
export const SAMPLE_MEMBERS: Member[] = Array.from({ length: 12 }, (_, i) => ({
  id: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
  fullName: i < ROLE_AT.length ? `Sample ${["Super admin", "Leader One", "Leader Two", "Admin One", "Admin Two"][i]}` : `Sample Member ${i - 4}`,
  username: i < ROLE_AT.length ? `sample_team_${i + 1}` : `sample_member_${i - 4}`,
  email: `sample${i + 1}@example.com`,
  role: ROLE_AT[i] ?? "member",
  joinedAt: day(`2026-${String(12 - Math.floor(i / 2)).padStart(2, "0")}-0${1 + (i % 8)}`),
  lastActiveAt: i % 3 === 0 ? null : day("2026-12-2" + (i % 7)),
}));

export const SAMPLE_LIST: MemberList = { members: SAMPLE_MEMBERS, info: pageInfo(1, SAMPLE_MEMBERS.length), failed: false };
export const SAMPLE_COUNTS: Overview = { members: 7, admins: 2, leaders: 2, superAdmins: 1, joined30: 6, onboarded: 11, promo: 4 };

export const SAMPLE_PAGES: PageSwitch[] = [
  { slug: "home", label: "Home", visible: true, alwaysOn: true, ready: true },
  { slug: "about", label: "About", visible: true, alwaysOn: false, ready: true },
  { slug: "events", label: "Events", visible: true, alwaysOn: false, ready: true },
  { slug: "contact", label: "Contact", visible: true, alwaysOn: false, ready: true },
];

export const SAMPLE_ACTIVITY: ActivityLine[] = [
  { id: "a1", at: day("2026-12-26"), text: "Sample Leader One made Sample Admin Two an Admin." },
  { id: "a2", at: day("2026-12-24"), text: "Sample Admin One switched Announcements on." },
  { id: "a3", at: day("2026-12-20"), text: "Sample Super admin made Sample Leader Two a Community Leader." },
  { id: "a4", at: day("2026-12-18"), text: "Sample Leader One removed an account (fake account)." },
  { id: "a5", at: day("2026-12-11"), text: "Sample Leader One switched Events on." },
];

export const SAMPLE_ADMIN_ANNOUNCEMENTS: Announcement[] = [
  ...SAMPLE_ANNOUNCEMENTS,
  { id: "sd1", title: "Sample draft: next meetup details", body: "A sample draft, not published yet.", link: null, is_pinned: false, is_published: false, published_at: null, created_at: day("2026-12-26") },
];
export const SAMPLE_ADMIN_LEARNINGS: LearningItem[] = [
  { id: "sl1", title: "Sample course: Getting started with Amazon Bedrock", summary: "Sample summary.", url: "https://skillbuilder.aws/", topic: "Generative AI", level: "beginner", is_published: true, sort_order: 1 },
  { id: "sl2", title: "Sample course: Machine learning basics", summary: "Sample summary.", url: "https://skillbuilder.aws/", topic: "Machine learning", level: "beginner", is_published: false, sort_order: 2 },
];

export function sampleTeamData(lead: boolean): TeamData {
  return {
    members: { total: 76, joined30: 6, active30: 31 },
    joins: monthlyJoins(joinDates, SAMPLE_NOW),
    todo: todoItems({ announcementDrafts: 1, learningDrafts: 1, sections: SAMPLE_SECTIONS }),
    learning: { started: 18, done: 9, people: 14 },
    announcements: SAMPLE_ANNOUNCEMENTS.slice(0, 3).map((a) => ({ id: a.id, title: a.title, publishedAt: a.published_at })),
    team: lead ? SAMPLE_MEMBERS.filter((m) => m.role !== "member").map((m) => ({ id: m.id, name: m.fullName, username: m.username, role: m.role })) : null,
  };
}

export const TEAM_ROLES = ["admin", "leader", "super_admin"] as const;
export type TeamRole = (typeof TEAM_ROLES)[number];
export const asTeamRole = (v: unknown): TeamRole => ((TEAM_ROLES as readonly string[]).includes(v as string) ? (v as TeamRole) : "leader");
