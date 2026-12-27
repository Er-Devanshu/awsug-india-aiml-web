import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AnnouncementsView } from "@/components/member-pages/AnnouncementsView";
import { PageFrame } from "@/components/member-pages/PageFrame";
import { requireViewer } from "@/lib/auth";
import { loadAnnouncements } from "@/lib/member-pages";
import { sectionOpen } from "@/lib/sections";
import "../../styles/member.css";
import "../../styles/member-rank.css";
import "../../styles/member-pages.css";

export const metadata: Metadata = {
  title: "Announcements · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

/* News from the team. Open only when the section is switched on and something is published; otherwise 404. */
export default async function AnnouncementsPage() {
  const { supabase } = await requireViewer("/dashboard/announcements");
  if (!(await sectionOpen(supabase, "announcements"))) notFound();
  const { items, failed } = await loadAnnouncements(supabase);
  return (
    <PageFrame title="Announcements" intro="News from the team, with pinned posts first.">
      <AnnouncementsView items={items} failed={failed} />
    </PageFrame>
  );
}
