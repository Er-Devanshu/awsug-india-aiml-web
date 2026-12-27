import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StaffGate } from "@/components/team/StaffGate";
import { ADMIN_TABS, AdminArea } from "@/components/team/AdminArea";
import { pickTab, tabHref } from "@/components/team/TeamFrame";
import { TeamGate } from "@/components/team/TeamGate";
import { requireViewer } from "@/lib/auth";
import type { Announcement, LearningItem } from "@/lib/content";
import { isTeam, loadMembers, parseMemberQuery } from "@/lib/leaders";
import { loadSections } from "@/lib/sections";
import { focus } from "@/lib/site";
import { loadTeamData } from "@/lib/team";
import "../styles/leaders.css";
import "../styles/admin-content.css";
import "../styles/member.css";
import "../styles/member-dash.css";
import "../styles/team.css";

/* Never indexed, never in the sitemap or the menu. */
export const metadata: Metadata = {
  title: "Admin · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

/** Topic suggestions for learning picks: the "Our focus" areas from the home page. */
const FOCUS_TOPICS = [...focus.pipeline.map((f) => f.title), focus.guard.title, focus.loop.title];

/* Admins, Community Leaders and Super admins, with an authenticator code in the last 12 hours; everyone else gets
   "page not found". Nothing is read before the code is entered. The database applies the same rules to every read
   and write. Tabs (?tab=): overview (default), members, announcements, learnings, sections, access. */
export default async function AdminPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const viewer = await requireViewer("/admin");
  if (!isTeam(viewer.role)) notFound();
  if (!viewer.freshSecondStep) {
    return <StaffGate title="Admin"><TeamGate area="admin" /></StaffGate>;
  }

  const params = await searchParams;
  const tab = pickTab(params.tab, ADMIN_TABS);
  const { supabase } = viewer;
  const common = { tab, viewerRole: viewer.role, hrefFor: tabHref("/admin", "overview"), linkFor: (p: string) => p, membersBase: "/admin" };

  if (tab === "overview") {
    const sections = await loadSections(supabase);
    const data = await loadTeamData(supabase, { viewerId: viewer.userId, sections, withTeam: false });
    return <AdminArea {...common} data={data} />;
  }
  if (tab === "members") {
    const query = parseMemberQuery(params);
    return <AdminArea {...common} list={await loadMembers(supabase, query)} query={query} />;
  }
  if (tab === "announcements") {
    const { data, error } = await supabase.from("announcements")
      .select("id, title, body, link, is_pinned, is_published, published_at, created_at")
      .order("created_at", { ascending: false }).limit(200);
    return <AdminArea {...common} announcements={error ? null : ((data ?? []) as Announcement[])} />;
  }
  if (tab === "learnings") {
    const { data, error } = await supabase.from("learnings")
      .select("id, title, summary, url, topic, level, is_published, sort_order")
      .order("sort_order").order("title").limit(300);
    return <AdminArea {...common} learnings={error ? null : ((data ?? []) as LearningItem[])} topics={FOCUS_TOPICS} />;
  }
  if (tab === "sections") return <AdminArea {...common} sections={await loadSections(supabase)} />;
  return <AdminArea {...common} />;
}
