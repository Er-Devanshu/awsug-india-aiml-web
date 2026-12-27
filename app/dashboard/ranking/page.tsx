import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/member-pages/PageFrame";
import { RankingBoard } from "@/components/member-pages/RankingBoard";
import { requireViewer } from "@/lib/auth";
import { parseDashboard } from "@/lib/dashboard";
import { loadRanking } from "@/lib/member-pages";
import { sectionOpen } from "@/lib/sections";
import "../../styles/member.css";
import "../../styles/member-rank.css";
import "../../styles/member-pages.css";

export const metadata: Metadata = {
  title: "Ranking · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

/* The overall and challenge rankings, up to 100 places each, usernames only. The member's own status and place come
   from my_dashboard. Open only when the section is open; otherwise 404. */
export default async function RankingPage() {
  const { supabase, profile } = await requireViewer("/dashboard/ranking");
  if (!(await sectionOpen(supabase, "ranking"))) notFound();
  const [overall, challenge, dash] = await Promise.all([
    loadRanking(supabase, "overall"),
    loadRanking(supabase, "challenge"),
    supabase.rpc("my_dashboard").then(({ data, error }) => (error ? null : (data as unknown)), () => null),
  ]);
  const d = parseDashboard(dash);
  return (
    <PageFrame title="Ranking" intro="Points from quizzes, challenges and blogs. Challenges also have their own ranking.">
      <RankingBoard
        status={d.ranking_status} me={profile.username}
        overall={{ rows: overall.items, failed: overall.failed, myPlace: d.ranking_overall.my_place, rankedMembers: d.ranking_overall.ranked_members }}
        challenge={{ rows: challenge.items, failed: challenge.failed, myPlace: d.ranking_challenge.my_place, rankedMembers: d.ranking_challenge.ranked_members }}
      />
    </PageFrame>
  );
}
