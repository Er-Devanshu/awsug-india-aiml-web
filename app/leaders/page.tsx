import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StaffGate } from "@/components/team/StaffGate";
import { LEADER_TABS, LeadersArea } from "@/components/team/LeadersArea";
import { pickTab, tabHref } from "@/components/team/TeamFrame";
import { TeamGate } from "@/components/team/TeamGate";
import { requireViewer } from "@/lib/auth";
import { canLead, loadActivity, loadMembers, loadOverview, loadPages, parseMemberQuery } from "@/lib/leaders";
import { loadSections } from "@/lib/sections";
import { loadTeamData } from "@/lib/team";
import "../styles/leaders.css";
import "../styles/member.css";
import "../styles/member-dash.css";
import "../styles/team.css";

/* Never indexed, never in the sitemap or the menu. */
export const metadata: Metadata = {
  title: "Leaders · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

/* Checked on every request: signed in (requireViewer), Community Leader or Super admin role from the database, and an
   authenticator code in the last 12 hours. Everyone else gets "page not found"; nothing is read before the code.
   Tabs (?tab=): overview (default), members, activity, access. No page controls: only the
   Super admin switches pages, in /super. */
export default async function LeadersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const viewer = await requireViewer("/leaders");
  if (!canLead(viewer.role)) notFound();
  if (!viewer.freshSecondStep) {
    return <StaffGate title="Leaders"><TeamGate area="leaders" /></StaffGate>;
  }

  const params = await searchParams;
  const tab = pickTab(params.tab, LEADER_TABS);
  const { supabase } = viewer;
  const common = { tab, viewerId: viewer.userId, viewerRole: viewer.role, hrefFor: tabHref("/leaders", "overview"), linkFor: (p: string) => p, membersBase: "/leaders" };

  if (tab === "overview") {
    const [sections, pages] = await Promise.all([loadSections(supabase), loadPages(supabase)]);
    const [data, activity] = await Promise.all([
      loadTeamData(supabase, { viewerId: viewer.userId, sections, withTeam: true }),
      loadActivity(supabase, pages),
    ]);
    return <LeadersArea {...common} data={data} activity={activity} />;
  }
  if (tab === "members") {
    const query = parseMemberQuery(params);
    const [counts, list] = await Promise.all([loadOverview(supabase), loadMembers(supabase, query)]);
    return <LeadersArea {...common} counts={counts} list={list} query={query} />;
  }
  if (tab === "activity") {
    const pages = await loadPages(supabase);
    return <LeadersArea {...common} activity={await loadActivity(supabase, pages)} />;
  }
  return <LeadersArea {...common} />;
}
