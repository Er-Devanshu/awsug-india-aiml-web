/* SAMPLE DATA for the local-only preview pages under /dashboard/preview. Not real members, posts or scores: every
   name says "sample". The live build never serves these pages (previewAllowed() is false there). */
import { memberNav, type Announcement } from "@/lib/content";
import type { ShellUser } from "@/components/member-shell/nav";
import type { BoardTrack } from "@/components/member-pages/RankingBoard";
import type { LearningWithProgress } from "@/lib/member-pages";

export const PERSONAS = ["newToday", "month", "active", "admin", "leader", "super", "superNoApp"] as const;
export type Persona = (typeof PERSONAS)[number];
export const PERSONA_LABEL: Record<Persona, string> = { newToday: "New today", month: "One month in", active: "Active member", admin: "Admin", leader: "Community Leader", super: "Super admin", superNoApp: "Super admin, no app yet" };
export const asPersona = (v: unknown): Persona => (PERSONAS as readonly string[]).includes(v as string) ? (v as Persona) : "active";

/** Open sections in the preview: all three built ones, or none for someone who joined today. */
export const previewOpen = (p: Persona = "active") => (p === "newToday" ? [] : ["announcements", "learnings", "ranking"]);
export const previewNav = (p: Persona = "active") => memberNav(previewOpen(p));

export function sampleUser(p: Persona = "active"): ShellUser {
  return {
    name: "Sample Member", username: "you_sample", avatarUrl: null,
    role: p === "admin" ? "admin" : p === "leader" ? "leader" : p === "super" || p === "superNoApp" ? "super_admin" : "member",
    level: p === "newToday" ? 1 : p === "month" ? 2 : 3,
  };
}

const iso = (d: string) => `${d}T10:00:00+05:30`;

export const SAMPLE_ANNOUNCEMENTS: Announcement[] = [
  { id: "sa1", title: "Sample announcement: welcome to the member area", body: "This is a sample pinned announcement.\nIt shows how a line break looks.\n\nA blank line starts a new paragraph, like this one.", link: "/events", is_pinned: true, is_published: true, published_at: iso("2026-12-01"), created_at: iso("2026-12-01") },
  { id: "sa2", title: "Sample announcement with a link to another site", body: "Sample text for an announcement that links to a page on another site. The button opens it in a new tab.", link: "https://aws.amazon.com/", is_pinned: false, is_published: true, published_at: iso("2026-12-20"), created_at: iso("2026-12-20") },
  { id: "sa3", title: "Sample announcement without a link", body: "Sample text. Announcements are plain text written by the team.", link: null, is_pinned: false, is_published: true, published_at: iso("2026-12-12"), created_at: iso("2026-12-12") },
];
export const SAMPLE_LATEST_AT = SAMPLE_ANNOUNCEMENTS[1].published_at;

const L = (id: string, title: string, topic: string, level: LearningWithProgress["level"], progress: LearningWithProgress["progress"], i: number): LearningWithProgress => ({
  id, title: `Sample course: ${title}`, summary: "Sample summary of what this course covers, in a sentence or two.",
  url: "https://skillbuilder.aws/", topic, level, is_published: true, sort_order: i, progress,
});
export const SAMPLE_LEARNINGS: LearningWithProgress[] = [
  L("sl1", "Getting started with Amazon Bedrock", "Generative AI", "beginner", "done", 1),
  L("sl2", "Prompt engineering basics", "Generative AI", "beginner", "started", 2),
  L("sl3", "Machine learning basics", "Machine learning", "beginner", "none", 3),
  L("sl4", "Training models with Amazon SageMaker", "Machine learning", "intermediate", "none", 4),
  L("sl5", "MLOps on AWS", "MLOps", "intermediate", "done", 5),
  L("sl6", "Building agents on AWS", "Generative AI", "advanced", "none", 6),
];

const rows = (n: number, top: number, step: number, offset = 0) =>
  Array.from({ length: n }, (_, i) => ({ place: i + 1, username: `sample_member_${i + 1 + offset}`, points: Math.max(10, top - i * step) }));

export const SAMPLE_RANKING: { overall: BoardTrack; challenge: BoardTrack } = {
  overall: { rows: rows(30, 2950, 90), myPlace: 42, rankedMembers: 57 },
  challenge: {
    rows: rows(20, 900, 40, 100).map((r) => (r.place === 4 ? { ...r, username: "you_sample" } : r)),
    myPlace: 4, rankedMembers: 31,
  },
};
