/* The admin area (/admin) by tab. Plain props: app/admin/page.tsx loads real data for the open tab only, and the
   sample preview passes sample data. Tabs: Overview, Members, Announcements, Learnings, Sections, Access. */
import { AnnouncementsAdmin } from "@/components/admin/AnnouncementsAdmin";
import { LearningsAdmin } from "@/components/admin/LearningsAdmin";
import { SectionSwitchList } from "@/components/admin/SectionSwitchList";
import { MembersTable } from "@/components/leaders/MembersTable";
import type { Announcement, LearningItem, Section } from "@/lib/content";
import type { MemberList, MemberQuery, Role } from "@/lib/leaders";
import type { TeamData } from "@/lib/team";
import { AccessTable } from "./AccessTable";
import { TeamFrame } from "./TeamFrame";
import { TeamOverview } from "./TeamOverview";

export const ADMIN_TABS = ["overview", "members", "announcements", "learnings", "sections", "access"] as const;
export type AdminTabKey = (typeof ADMIN_TABS)[number];
const LABEL: Record<AdminTabKey, string> = { overview: "Overview", members: "Members", announcements: "Announcements", learnings: "Learnings", sections: "Sections", access: "Access" };
const SUB: Record<AdminTabKey, string> = {
  overview: "What needs doing, and how the community is growing.",
  members: "Everyone who has joined. Only the team can see these details.",
  announcements: "Write news for members. Drafts stay hidden until you publish them.",
  learnings: "Courses and guides on AWS sites for members to learn from, in the order they should take them.",
  sections: "A section shows in members' menus once it's switched on and has something published.",
  access: "What each role can do on this website.",
};

export type AdminAreaProps = {
  tab: AdminTabKey; viewerRole: Role;
  hrefFor: (key: string) => string; linkFor: (path: string) => string; membersBase: string; banner?: React.ReactNode;
  data?: TeamData; list?: MemberList; query?: MemberQuery;
  announcements?: Announcement[] | null; learnings?: LearningItem[] | null; topics?: string[]; sections?: Section[];
};

export function AdminArea(p: AdminAreaProps) {
  return (
    <TeamFrame title="Admin" sub={SUB[p.tab]} tabs={ADMIN_TABS.map((k) => ({ key: k, label: LABEL[k] }))} current={p.tab} hrefFor={p.hrefFor} banner={p.banner}>
      {p.tab === "overview" && p.data && <TeamOverview data={p.data} lead={false} hrefFor={p.linkFor} />}
      {p.tab === "members" && p.list && p.query && <MembersTable list={p.list} query={p.query} basePath={p.membersBase} readOnly keep={{ tab: "members" }} />}
      {p.tab === "announcements" && <AnnouncementsAdmin items={p.announcements ?? null} />}
      {p.tab === "learnings" && <LearningsAdmin items={p.learnings ?? null} topicSuggestions={p.topics ?? []} />}
      {p.tab === "sections" && <SectionsCard sections={p.sections ?? []} />}
      {p.tab === "access" && <AccessTable viewerRole={p.viewerRole} />}
    </TeamFrame>
  );
}

export function SectionsCard({ sections }: { sections: Section[] }) {
  return (
    <section className="ld-card" aria-labelledby="ad-sections-h">
      <header className="ld-head"><h2 id="ad-sections-h">Member sections</h2></header>
      <p className="ld-sub">A section shows in members&apos; menus when it&apos;s switched on and has something published.</p>
      {sections.length ? <SectionSwitchList sections={sections} /> : <p className="ld-empty" role="alert">We couldn&apos;t load the sections just now. Please refresh to try again.</p>}
    </section>
  );
}
