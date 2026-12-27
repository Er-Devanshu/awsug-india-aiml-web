import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShellFrame } from "@/components/member-shell/ShellFrame";
import { ADMIN_TABS, AdminArea } from "@/components/team/AdminArea";
import { pickTab, tabHref } from "@/components/team/TeamFrame";
import { previewAllowed } from "@/lib/dashboard";
import { parseMemberQuery } from "@/lib/leaders";
import { PreviewBanner, SampleSwitch } from "../PreviewBanner";
import { previewNav, sampleUser } from "../sample";
import { previewLink, ROLE_SWITCH_LABEL } from "../team-links";
import { asTeamRole, SAMPLE_ADMIN_ANNOUNCEMENTS, SAMPLE_ADMIN_LEARNINGS, SAMPLE_LIST, SAMPLE_SECTIONS, sampleTeamData, TEAM_ROLES } from "../team-sample";
import "../../../styles/member-shell.css";
import "../../../styles/member.css";
import "../../../styles/member-dash.css";
import "../../../styles/leaders.css";
import "../../../styles/admin-content.css";
import "../../../styles/team.css";

export const metadata: Metadata = { title: "Preview: Admin", robots: { index: false, follow: false } };

/* Local-only look at /admin with sample data (?as=admin|leader|super_admin&tab=…). No sign-in, no database. */
export default async function AdminPreview({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (!previewAllowed()) notFound();
  const sp = await searchParams;
  const role = asTeamRole(Array.isArray(sp.as) ? sp.as[0] : sp.as ?? "admin");
  const tab = pickTab(sp.tab, ADMIN_TABS);
  const base = "/dashboard/preview/admin";
  return (
    <ShellFrame user={{ ...sampleUser("admin"), role }} nav={previewNav("active")} latestAnnouncementAt={null} preview>
      <AdminArea
        tab={tab} viewerRole={role} hrefFor={tabHref(base, "overview", { as: role })} linkFor={previewLink(role)} membersBase={base}
        data={sampleTeamData(false)} list={SAMPLE_LIST} query={parseMemberQuery({})}
        announcements={SAMPLE_ADMIN_ANNOUNCEMENTS} learnings={SAMPLE_ADMIN_LEARNINGS} topics={["Generative AI", "Machine learning", "MLOps"]} sections={SAMPLE_SECTIONS}
        banner={
          <PreviewBanner current={base}>
            <SampleSwitch label="Sample role" current={role} items={TEAM_ROLES.map((r) => ({ key: r, label: ROLE_SWITCH_LABEL[r], href: `${base}?as=${r}${tab === "overview" ? "" : `&tab=${tab}`}` }))} />
          </PreviewBanner>
        }
      />
    </ShellFrame>
  );
}
