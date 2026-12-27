import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ShellFrame } from "@/components/member-shell/ShellFrame";
import { PageFrame } from "@/components/member-pages/PageFrame";
import { AnnouncementsView } from "@/components/member-pages/AnnouncementsView";
import { sortAnnouncements } from "@/lib/content";
import { previewAllowed } from "@/lib/dashboard";
import { PreviewBanner } from "../PreviewBanner";
import { previewNav, SAMPLE_ANNOUNCEMENTS, SAMPLE_LATEST_AT, sampleUser } from "../sample";
import "../../../styles/member-shell.css";
import "../../../styles/member.css";
import "../../../styles/member-rank.css";
import "../../../styles/member-pages.css";

export const metadata: Metadata = { title: "Announcements preview (sample data)", robots: { index: false, follow: false } };
/* Read at request time, so the live build answers 404 instead of serving sample data. */
export const dynamic = "force-dynamic";

/* Local-only look at /dashboard/announcements with SAMPLE data. No sign-in, no Supabase. */
export default function PreviewAnnouncements() {
  if (!previewAllowed()) notFound();
  return (
    <ShellFrame user={sampleUser()} nav={previewNav()} latestAnnouncementAt={SAMPLE_LATEST_AT} preview>
      <PageFrame title="Announcements" intro="News from the team, with pinned posts first." banner={<PreviewBanner current="/dashboard/preview/announcements" />}>
        <AnnouncementsView items={sortAnnouncements(SAMPLE_ANNOUNCEMENTS)} />
      </PageFrame>
    </ShellFrame>
  );
}
