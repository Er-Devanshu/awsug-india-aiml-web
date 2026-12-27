import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SecondStep } from "@/components/auth/SecondStep";
import { LeaderDashboard, StaffGate } from "@/components/leaders/LeaderDashboard";
import { requireViewer } from "@/lib/auth";
import { loadActivity, loadMembers, loadOverview, loadPages, parseMemberQuery } from "@/lib/leaders";
import "../styles/leaders.css";

/* Never indexed, never in the sitemap or the menu. */
export const metadata: Metadata = {
  title: "Community Leader dashboard · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

/* Checked on every request: signed in (requireViewer), Community Leader role from the database, and an
   authenticator code in the last 12 hours. Everyone else gets "page not found". The database applies the same rules. */
export default async function LeadersPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const viewer = await requireViewer("/leaders");
  if (viewer.role !== "leader") notFound();
  if (!viewer.freshSecondStep) {
    return <StaffGate title="Community Leader dashboard"><SecondStep title="Confirm it's you" /></StaffGate>;
  }

  const query = parseMemberQuery(await searchParams);
  const { supabase } = viewer;
  const [counts, list, activity] = await Promise.all([
    loadOverview(supabase),
    loadMembers(supabase, query),
    loadPages(supabase).then(async (pages) => ({ pages, lines: await loadActivity(supabase, pages) })),
  ]);

  return <LeaderDashboard counts={counts} list={list} query={query} pages={activity.pages} activity={activity.lines} viewerId={viewer.userId} />;
}
