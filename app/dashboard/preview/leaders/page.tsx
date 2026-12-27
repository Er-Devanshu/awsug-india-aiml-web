import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShellFrame } from "@/components/member-shell/ShellFrame";
import { LEADER_TABS, LeadersArea } from "@/components/team/LeadersArea";
import { pickTab, tabHref } from "@/components/team/TeamFrame";
import { previewAllowed } from "@/lib/dashboard";
import { parseMemberQuery } from "@/lib/leaders";
import { PreviewBanner, SampleSwitch } from "../PreviewBanner";
import { previewNav, sampleUser } from "../sample";
import { previewLink, ROLE_SWITCH_LABEL } from "../team-links";
import { asTeamRole, SAMPLE_ACTIVITY, SAMPLE_COUNTS, SAMPLE_LIST, SAMPLE_PAGES, sampleTeamData, TEAM_ROLES } from "../team-sample";
import "../../../styles/member-shell.css";
import "../../../styles/member.css";
import "../../../styles/member-dash.css";
import "../../../styles/leaders.css";
import "../../../styles/team.css";

export const metadata: Metadata = { title: "Preview: Leaders", robots: { index: false, follow: false } };

/* Local-only look at /leaders with sample data (?as=leader|super_admin&tab=…). An Admin has no Leaders page, which
   the preview says instead of showing it. No sign-in, no database. */
export default async function LeadersPreview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!previewAllowed()) notFound();
  const sp = await searchParams;
  const role = asTeamRole(Array.isArray(sp.as) ? sp.as[0] : sp.as);
  const tab = pickTab(sp.tab, LEADER_TABS);
  const base = "/dashboard/preview/leaders";
  const banner = (
    <PreviewBanner current={base}>
      <SampleSwitch label="Sample role" current={role} items={TEAM_ROLES.map((r) => ({ key: r, label: ROLE_SWITCH_LABEL[r], href: `${base}?as=${r}${tab === "overview" ? "" : `&tab=${tab}`}` }))} />
    </PreviewBanner>
  );
  return (
    <ShellFrame user={{ ...sampleUser("admin"), role }} nav={previewNav("active")} latestAnnouncementAt={null} preview>
      {role === "admin" ? (
        <div className="md mx tm"><div className="mx-wrap tm-wrap">{banner}
          <p className="mx-note" role="status">Admins don&rsquo;t have a Leaders page: it isn&rsquo;t in their menu, and visiting /leaders gives them &ldquo;page not found&rdquo;. Switch to a Community Leader or a Super admin above.</p>
        </div></div>
      ) : (
        <LeadersArea
          tab={tab} viewerId={SAMPLE_LIST.members[role === "super_admin" ? 0 : 1].id} viewerRole={role}
          hrefFor={tabHref(base, "overview", { as: role })} linkFor={previewLink(role)} membersBase={base}
          data={sampleTeamData(true)} counts={SAMPLE_COUNTS} list={SAMPLE_LIST} query={parseMemberQuery({})}
          pages={SAMPLE_PAGES} activity={SAMPLE_ACTIVITY} banner={banner}
        />
      )}
    </ShellFrame>
  );
}
