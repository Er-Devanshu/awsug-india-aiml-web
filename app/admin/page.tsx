import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdminHome } from "@/components/admin/AdminHome";
import { AdminFrame, AdminTabs, parseAdminTab } from "@/components/admin/AdminTabs";
import { AnnouncementsAdmin } from "@/components/admin/AnnouncementsAdmin";
import { LearningsAdmin } from "@/components/admin/LearningsAdmin";
import { SectionSwitches } from "@/components/admin/SectionSwitches";
import { SecondStep } from "@/components/auth/SecondStep";
import { StaffGate } from "@/components/leaders/LeaderDashboard";
import { requireViewer } from "@/lib/auth";
import type { Announcement, LearningItem } from "@/lib/content";
import { countMembers, loadMembers, parseMemberQuery } from "@/lib/leaders";
import { focus } from "@/lib/site";
import "../styles/leaders.css";
import "../styles/admin-content.css";

/* Never indexed, never in the sitemap or the menu. */
export const metadata: Metadata = {
  title: "Admin area · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

/** Topic suggestions for learning picks: the "Our focus" areas from the home page. */
const FOCUS_TOPICS = [...focus.pipeline.map((f) => f.title), focus.guard.title, focus.loop.title];

/* Admins and Community Leaders only, with an authenticator code in the last 12 hours; everyone else gets
   "page not found". The database applies the same rules to every read and write. Tabs: ?tab=members (default),
   announcements, learnings, sections. */
export default async function AdminPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const viewer = await requireViewer("/admin");
  if (viewer.role !== "admin" && viewer.role !== "leader") notFound();
  if (!viewer.freshSecondStep) {
    return <StaffGate title="Admin area"><SecondStep title="Confirm it's you" /></StaffGate>;
  }

  const params = await searchParams;
  const tab = parseAdminTab(params.tab);
  const { supabase } = viewer;

  if (tab === "announcements") {
    const { data, error } = await supabase.from("announcements")
      .select("id, title, body, link, is_pinned, is_published, published_at, created_at")
      .order("created_at", { ascending: false }).limit(200);
    return (
      <AdminFrame current={tab} lede="Write news for members. Drafts stay hidden until you publish them.">
        <AnnouncementsAdmin items={error ? null : ((data ?? []) as Announcement[])} />
      </AdminFrame>
    );
  }

  if (tab === "learnings") {
    const { data, error } = await supabase.from("learnings")
      .select("id, title, summary, url, topic, level, is_published, sort_order")
      .order("sort_order").order("title").limit(300);
    return (
      <AdminFrame current={tab} lede="Choose courses and guides on AWS sites for members to learn from, in the order they should take them.">
        <LearningsAdmin items={error ? null : ((data ?? []) as LearningItem[])} topicSuggestions={FOCUS_TOPICS} />
      </AdminFrame>
    );
  }

  if (tab === "sections") {
    return (
      <AdminFrame current={tab} lede="Switch member sections on or off. Members only see a section once it's on and has something published.">
        <SectionSwitches />
      </AdminFrame>
    );
  }

  const query = parseMemberQuery(params);
  const [total, list] = await Promise.all([countMembers(supabase), loadMembers(supabase, query)]);
  return <AdminHome total={total} list={list} query={query} nav={<AdminTabs current="members" />} />;
}
