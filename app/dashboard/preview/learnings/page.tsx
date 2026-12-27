import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShellFrame } from "@/components/member-shell/ShellFrame";
import { PageFrame } from "@/components/member-pages/PageFrame";
import { LearningsBrowser } from "@/components/member-pages/LearningsBrowser";
import { previewAllowed } from "@/lib/dashboard";
import { PreviewBanner } from "../PreviewBanner";
import { previewNav, SAMPLE_LEARNINGS, SAMPLE_LATEST_AT, sampleUser } from "../sample";
import "../../../styles/member-shell.css";
import "../../../styles/member.css";
import "../../../styles/member-rank.css";
import "../../../styles/member-pages.css";

export const metadata: Metadata = { title: "Learnings preview (sample data)", robots: { index: false, follow: false } };
/* Read at request time, so the live build answers 404 instead of serving sample data. */
export const dynamic = "force-dynamic";

/* Local-only look at /dashboard/learnings with SAMPLE data. No sign-in, no Supabase. */
export default function PreviewLearnings() {
  if (!previewAllowed()) notFound();
  return (
    <ShellFrame user={sampleUser()} nav={previewNav()} latestAnnouncementAt={SAMPLE_LATEST_AT} preview>
      <PageFrame title="Learnings" intro="Short courses picked by our admins, to learn at your own pace." banner={<PreviewBanner current="/dashboard/preview/learnings" />}>
        <LearningsBrowser items={SAMPLE_LEARNINGS} preview />
      </PageFrame>
    </ShellFrame>
  );
}
