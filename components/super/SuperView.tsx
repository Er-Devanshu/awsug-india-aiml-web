/* The Super admin area (/super) by tab. Plain props, like AdminArea and LeadersArea: app/super/page.tsx loads real
   data for the open tab only, and /dashboard/preview/super passes sample data with `preview` (then nothing is sent).
   Tabs: Overview, Pages, Members and roles, Content, Activity. Members, content and the activity log reuse the
   /leaders and /admin components. */
import Link from "next/link";
import { AnnouncementsAdmin } from "@/components/admin/AnnouncementsAdmin";
import { LearningsAdmin } from "@/components/admin/LearningsAdmin";
import { ActivityLog } from "@/components/leaders/ActivityLog";
import { MembersTable } from "@/components/leaders/MembersTable";
import { Overview as Counts } from "@/components/leaders/Overview";
import { TeamFrame } from "@/components/team/TeamFrame";
import type { Announcement, LearningItem } from "@/lib/content";
import type { ActivityLine, MemberList, MemberQuery, Overview as CountData } from "@/lib/leaders";
import type { SuperOverview, SuperTab } from "@/lib/super-overview";
import { SuperOverviewTab } from "./SuperOverviewTab";
import { SuperPages } from "./SuperPages";

export const SUPER_TABS = ["overview", "pages", "members", "content", "activity"] as const satisfies readonly SuperTab[];
const LABEL: Record<SuperTab, string> = { overview: "Overview", pages: "Pages", members: "Members and roles", content: "Content", activity: "Activity" };
const SUB: Record<SuperTab, string> = {
  overview: "How the community is growing, and what to set up next.",
  pages: "Only you switch pages on or off. Admins and Community Leaders have no page controls.",
  members: "Give people a role or remove an account. Every change is written to the activity log.",
  content: "Announcements and learning picks for members. Drafts stay hidden until they are published.",
  activity: "Every role change, removal and page switch, newest first.",
};

const COULD_NOT_LOAD = "We couldn't load this just now. Please refresh to try again.";

export type SuperViewProps = {
  tab: SuperTab;
  /** Tab links (the preview keeps its own address). */
  hrefFor: (key: string) => string;
  banner?: React.ReactNode;
  /** Sample preview: the buttons and switches say so instead of saving. */
  preview?: boolean;
  overview: SuperOverview | null;
  activity?: ActivityLine[] | null;
  viewerId: string;
  membersBase: string;
  counts?: CountData | null; list?: MemberList; query?: MemberQuery;
  announcements?: Announcement[] | null; learnings?: LearningItem[] | null; topics?: string[];
};

export function SuperView(p: SuperViewProps) {
  return (
    <TeamFrame title="Super admin" sub={SUB[p.tab]} tabs={SUPER_TABS.map((k) => ({ key: k, label: LABEL[k] }))} current={p.tab} hrefFor={p.hrefFor} banner={p.banner}>
      <div className="sa">
        {p.tab === "overview" && (p.overview
          ? <SuperOverviewTab overview={p.overview} activity={p.activity ?? null} hrefFor={p.hrefFor} />
          : <p className="ld-empty" role="alert">{COULD_NOT_LOAD}</p>)}

        {p.tab === "pages" && (p.overview
          ? <SuperPages pages={p.overview.pages} preview={!!p.preview} />
          : <p className="ld-empty" role="alert">We couldn&apos;t load the pages just now. Please refresh to try again.</p>)}

        {p.tab === "members" && p.list && p.query && (
          <>
            <Counts counts={p.counts ?? null} />
            <MembersTable list={p.list} query={p.query} basePath={p.membersBase} viewerId={p.viewerId} viewerRole="super_admin" superCount={p.counts?.superAdmins ?? 0} keep={{ tab: "members" }} />
          </>
        )}

        {p.tab === "content" && (
          <>
            {p.overview && (
              <nav className="sa-jump" aria-label="Content">
                <ul>
                  <li><Link href="#sa-ann">Announcements</Link> <span>{p.overview.content.announcements.published} published, {p.overview.content.announcements.drafts} {p.overview.content.announcements.drafts === 1 ? "draft" : "drafts"}</span></li>
                  <li><Link href="#sa-learn">Learnings</Link> <span>{p.overview.content.learnings.published} published, {p.overview.content.learnings.drafts} {p.overview.content.learnings.drafts === 1 ? "draft" : "drafts"}</span></li>
                </ul>
              </nav>
            )}
            <div id="sa-ann" className="sa-anchor"><AnnouncementsAdmin items={p.announcements ?? null} /></div>
            <div id="sa-learn" className="sa-anchor"><LearningsAdmin items={p.learnings ?? null} topicSuggestions={p.topics ?? []} /></div>
          </>
        )}

        {p.tab === "activity" && <ActivityLog lines={p.activity ?? null} />}
      </div>
    </TeamFrame>
  );
}
