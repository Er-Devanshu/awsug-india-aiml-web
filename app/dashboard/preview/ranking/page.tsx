import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShellFrame } from "@/components/member-shell/ShellFrame";
import { PageFrame } from "@/components/member-pages/PageFrame";
import { RankingBoard } from "@/components/member-pages/RankingBoard";
import { previewAllowed } from "@/lib/dashboard";
import { PreviewBanner } from "../PreviewBanner";
import { previewNav, SAMPLE_RANKING, SAMPLE_LATEST_AT, sampleUser } from "../sample";
import "../../../styles/member-shell.css";
import "../../../styles/member.css";
import "../../../styles/member-rank.css";
import "../../../styles/member-pages.css";

export const metadata: Metadata = { title: "Ranking preview (sample data)", robots: { index: false, follow: false } };
/* Read at request time, so the live build answers 404 instead of serving sample data. */
export const dynamic = "force-dynamic";

/* Local-only look at /dashboard/ranking with SAMPLE data. No sign-in, no Supabase. */
export default function PreviewRanking() {
  if (!previewAllowed()) notFound();
  return (
    <ShellFrame user={sampleUser()} nav={previewNav()} latestAnnouncementAt={SAMPLE_LATEST_AT} preview>
      <PageFrame title="Ranking" intro="Points from quizzes, challenges and blogs. Challenges also have their own ranking." banner={<PreviewBanner current="/dashboard/preview/ranking" />}>
        <RankingBoard status="ranked" me="you_sample" overall={SAMPLE_RANKING.overall} challenge={SAMPLE_RANKING.challenge} profileHref="/dashboard/preview/profile" />
      </PageFrame>
    </ShellFrame>
  );
}
