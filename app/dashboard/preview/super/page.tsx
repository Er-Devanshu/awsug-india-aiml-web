import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShellFrame } from "@/components/member-shell/ShellFrame";
import { SUPER_TABS, SuperView } from "@/components/super/SuperView";
import { pickTab, tabHref } from "@/components/team/TeamFrame";
import { previewAllowed } from "@/lib/dashboard";
import { parseMemberQuery } from "@/lib/leaders";
import { PreviewBanner } from "../PreviewBanner";
import { previewNav, sampleUser } from "../sample";
import { SAMPLE_SUPER_ACTIVITY, sampleSuperOverview } from "../super-sample";
import { SAMPLE_ADMIN_ANNOUNCEMENTS, SAMPLE_ADMIN_LEARNINGS, SAMPLE_COUNTS, SAMPLE_LIST } from "../team-sample";
import "../../../styles/member-shell.css";
import "../../../styles/member.css";
import "../../../styles/member-dash.css";
import "../../../styles/leaders.css";
import "../../../styles/admin-content.css";
import "../../../styles/team.css";

export const metadata: Metadata = { title: "Preview: Super admin", robots: { index: false, follow: false } };

/* Local-only look at /super with sample data (?tab=…). No sign-in, no database: the page switches only say that
   nothing was saved. */
export default async function SuperPreview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!previewAllowed()) notFound();
  const sp = await searchParams;
  const tab = pickTab(sp.tab, SUPER_TABS);
  const base = "/dashboard/preview/super";
  const banner = <PreviewBanner current={base} />;
  return (
    <ShellFrame user={{ ...sampleUser("admin"), name: "Sample Super admin", role: "super_admin" }} nav={previewNav("active")} latestAnnouncementAt={null} preview>
      <SuperView
        tab={tab} preview hrefFor={tabHref(base, "overview")} banner={banner}
        overview={sampleSuperOverview()} activity={SAMPLE_SUPER_ACTIVITY}
        viewerId={SAMPLE_LIST.members[0].id} membersBase={base} counts={SAMPLE_COUNTS} list={SAMPLE_LIST} query={parseMemberQuery({})}
        announcements={SAMPLE_ADMIN_ANNOUNCEMENTS} learnings={SAMPLE_ADMIN_LEARNINGS} topics={["Generative AI", "Machine learning", "MLOps"]}
      />
    </ShellFrame>
  );
}
