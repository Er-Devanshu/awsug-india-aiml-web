import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StaffGate } from "@/components/team/StaffGate";
import { pickTab, tabHref } from "@/components/team/TeamFrame";
import { TeamGate } from "@/components/team/TeamGate";
import { SUPER_TABS, SuperView } from "@/components/super/SuperView";
import { requireViewer } from "@/lib/auth";
import type { Announcement, LearningItem } from "@/lib/content";
import { loadActivity, loadMembers, loadOverview as loadCounts, parseMemberQuery, type PageSwitch } from "@/lib/leaders";
import { focus } from "@/lib/site";
import { loadSuperOverview, type SuperOverview } from "@/lib/super-overview";
import "../styles/leaders.css";
import "../styles/admin-content.css";
import "../styles/member.css";
import "../styles/member-dash.css";
import "../styles/team.css";

/* Never indexed, never in the sitemap or the public menu. */
export const metadata: Metadata = {
  title: "Super admin · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

/** Topic suggestions for learning picks: the "Our focus" areas from the home page (as /admin). */
const FOCUS_TOPICS = [...focus.pipeline.map((f) => f.title), focus.guard.title, focus.loop.title];

/** Page labels for the activity log's sentences. */
const asSwitches = (o: SuperOverview | null): PageSwitch[] | null =>
  o && o.pages.map((p) => ({ slug: p.slug, label: p.label, visible: p.isVisible, alwaysOn: p.alwaysOn, ready: p.isReady }));

/* Checked on every request: signed in (requireViewer), the Super admin role from the database, and an authenticator
   code in the last 12 hours. Everyone else gets "page not found"; nothing is read before the code. The database
   applies the same rules again to every read (super_admin_overview) and every change (app/super/actions.ts).
   Tabs (?tab=): overview (default), pages, members, content, activity. */
export default async function SuperPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const viewer = await requireViewer("/super");
  if (viewer.role !== "super_admin") notFound();
  if (!viewer.freshSecondStep) {
    return <StaffGate title="Super admin"><TeamGate area="super" /></StaffGate>;
  }

  const params = await searchParams;
  const tab = pickTab(params.tab, SUPER_TABS);
  const { supabase } = viewer;
  const common = { tab, viewerId: viewer.userId, hrefFor: tabHref("/super", "overview"), membersBase: "/super" };

  if (tab === "overview" || tab === "activity") {
    const overview = await loadSuperOverview(viewer);
    const activity = await loadActivity(supabase, asSwitches(overview));
    return <SuperView {...common} overview={overview} activity={activity} />;
  }
  if (tab === "pages") return <SuperView {...common} overview={await loadSuperOverview(viewer)} />;
  if (tab === "members") {
    const query = parseMemberQuery(params);
    const [counts, list] = await Promise.all([loadCounts(supabase), loadMembers(supabase, query)]);
    return <SuperView {...common} overview={null} counts={counts} list={list} query={query} />;
  }
  /* content */
  const [overview, ann, learn] = await Promise.all([
    loadSuperOverview(viewer),
    supabase.from("announcements").select("id, title, body, link, is_pinned, is_published, published_at, created_at").order("created_at", { ascending: false }).limit(200),
    supabase.from("learnings").select("id, title, summary, url, topic, level, is_published, sort_order").order("sort_order").order("title").limit(300),
  ]);
  return (
    <SuperView {...common} overview={overview}
      announcements={ann.error ? null : ((ann.data ?? []) as Announcement[])}
      learnings={learn.error ? null : ((learn.data ?? []) as LearningItem[])} topics={FOCUS_TOPICS} />
  );
}
