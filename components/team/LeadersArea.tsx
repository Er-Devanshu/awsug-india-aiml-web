/* The Community Leader area (/leaders) by tab, for Community Leaders and Super admins. Plain props, like AdminArea.
   Tabs: Overview, Members and roles, Website pages, Activity, Access. Announcements, learnings and member sections
   live in /admin, which leaders open too. */
import { ActivityLog } from "@/components/leaders/ActivityLog";
import { MembersTable } from "@/components/leaders/MembersTable";
import { Overview } from "@/components/leaders/Overview";
import { PageSwitches } from "@/components/leaders/PageSwitches";
import type { ActivityLine, MemberList, MemberQuery, Overview as Counts, PageSwitch, Role } from "@/lib/leaders";
import type { TeamData } from "@/lib/team";
import { AccessTable } from "./AccessTable";
import { TeamFrame } from "./TeamFrame";
import { TeamOverview } from "./TeamOverview";

export const LEADER_TABS = ["overview", "members", "pages", "activity", "access"] as const;
export type LeaderTabKey = (typeof LEADER_TABS)[number];
const LABEL: Record<LeaderTabKey, string> = { overview: "Overview", members: "Members and roles", pages: "Website pages", activity: "Activity", access: "Access" };
const SUB: Record<LeaderTabKey, string> = {
  overview: "What needs doing, the team, and the latest changes.",
  members: "Give people a role or remove an account. Every change is written to the activity log.",
  pages: "A page that is off is hidden from the menu and from direct visits.",
  activity: "Every role change, removal and switch, newest first.",
  access: "What each role can do on this website.",
};

export type LeadersAreaProps = {
  tab: LeaderTabKey; viewerId: string; viewerRole: Role;
  hrefFor: (key: string) => string; linkFor: (path: string) => string; membersBase: string; banner?: React.ReactNode;
  data?: TeamData; counts?: Counts | null; list?: MemberList; query?: MemberQuery; pages?: PageSwitch[] | null; activity?: ActivityLine[] | null;
};

export function LeadersArea(p: LeadersAreaProps) {
  return (
    <TeamFrame title={p.viewerRole === "super_admin" ? "Leaders · Super admin" : "Leaders"} sub={SUB[p.tab]}
      tabs={LEADER_TABS.map((k) => ({ key: k, label: LABEL[k] }))} current={p.tab} hrefFor={p.hrefFor} banner={p.banner}>
      {p.tab === "overview" && p.data && <TeamOverview data={p.data} lead pages={p.pages} activity={p.activity} hrefFor={p.linkFor} />}
      {p.tab === "members" && p.list && p.query && (
        <>
          <Overview counts={p.counts ?? null} />
          <MembersTable list={p.list} query={p.query} basePath={p.membersBase} viewerId={p.viewerId} viewerRole={p.viewerRole} superCount={p.counts?.superAdmins ?? 0} keep={{ tab: "members" }} />
        </>
      )}
      {p.tab === "pages" && <PageSwitches pages={p.pages ?? null} />}
      {p.tab === "activity" && <ActivityLog lines={p.activity ?? null} />}
      {p.tab === "access" && <AccessTable viewerRole={p.viewerRole} />}
    </TeamFrame>
  );
}
