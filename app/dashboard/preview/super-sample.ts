/* SAMPLE DATA for the Super admin preview (/dashboard/preview/super). Every name says "Sample"; nothing here is a
   real member, post or count, and nothing reads the database. Served only where previewAllowed() is true. */
import type { ActivityLine } from "@/lib/leaders";
import type { SuperOverview } from "@/lib/super-overview";
import { SAMPLE_MEMBERS } from "./team-sample";

const at = (d: string, t = "10:00") => `${d}T${t}:00+05:30`;

/** Twelve Mondays ending with the week of 21 Dec 2026, with made-up join counts. */
const WEEKS = ["2026-10-05", "2026-10-12", "2026-10-19", "2026-10-26", "2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07", "2026-12-14", "2026-12-21"];
const JOINS = [1, 3, 2, 0, 4, 2, 5, 3, 6, 4, 7, 2]; // sample only

export function sampleSuperOverview(): SuperOverview {
  return {
    members: { total: 76, unfinished: 5, joined7: 2, joined30: 13, active7: 24 },
    joinedByWeek: WEEKS.map((w, i) => ({ weekStartsOn: w, members: JOINS[i] })),
    team: SAMPLE_MEMBERS.filter((m) => m.role !== "member").map((m, i) => ({
      id: m.id, name: m.fullName, username: m.username, role: m.role, hasAuthenticator: i !== 4, lastActiveAt: m.lastActiveAt,
    })),
    pages: [
      { slug: "home", label: "Home", isVisible: true, isReady: true, alwaysOn: true, updatedAt: null, hasContent: null },
      { slug: "about", label: "About", isVisible: true, isReady: true, alwaysOn: false, updatedAt: at("2026-11-02"), hasContent: null },
      { slug: "events", label: "Events", isVisible: true, isReady: true, alwaysOn: false, updatedAt: at("2026-12-11"), hasContent: null },
      { slug: "contact", label: "Contact", isVisible: true, isReady: true, alwaysOn: false, updatedAt: at("2026-11-02"), hasContent: null },
      { slug: "code-of-conduct", label: "Code of conduct", isVisible: true, isReady: true, alwaysOn: false, updatedAt: at("2026-11-02"), hasContent: null },
      { slug: "privacy", label: "Privacy", isVisible: false, isReady: true, alwaysOn: false, updatedAt: at("2026-12-20"), hasContent: null },
      { slug: "announcements", label: "Announcements", isVisible: true, isReady: true, alwaysOn: false, updatedAt: at("2026-12-24"), hasContent: true },
      { slug: "learnings", label: "Learnings", isVisible: true, isReady: true, alwaysOn: false, updatedAt: at("2026-12-22"), hasContent: false },
      { slug: "ranking", label: "Ranking", isVisible: true, isReady: true, alwaysOn: false, updatedAt: at("2026-12-01"), hasContent: true },
      { slug: "blogs", label: "Blogs", isVisible: false, isReady: true, alwaysOn: false, updatedAt: at("2026-12-18"), hasContent: true },
      { slug: "quizzes", label: "Quizzes", isVisible: false, isReady: false, alwaysOn: false, updatedAt: null, hasContent: false },
      { slug: "challenges", label: "Challenges", isVisible: false, isReady: false, alwaysOn: false, updatedAt: null, hasContent: false },
      { slug: "hackathons", label: "Hackathons", isVisible: false, isReady: false, alwaysOn: false, updatedAt: null, hasContent: false },
      { slug: "results", label: "Rewards Hub", isVisible: false, isReady: true, alwaysOn: false, updatedAt: at("2026-12-28"), hasContent: true },
    ],
    content: { announcements: { published: 4, drafts: 1 }, learnings: { published: 0, drafts: 2 } },
  };
}

export const SAMPLE_SUPER_ACTIVITY: ActivityLine[] = [
  { id: "s1", at: at("2026-12-26", "18:20"), text: "Sample Super admin switched Privacy off." },
  { id: "s4", at: at("2026-12-24"), text: "Sample Super admin switched Announcements on." },
  { id: "s5", at: at("2026-12-22"), text: "Sample Super admin switched Learnings on." },
  { id: "s6", at: at("2026-12-20"), text: "Sample Super admin made Sample Leader Two a Community Leader." },
  { id: "s7", at: at("2026-12-18"), text: "Sample Leader One removed an account (fake account)." },
];
