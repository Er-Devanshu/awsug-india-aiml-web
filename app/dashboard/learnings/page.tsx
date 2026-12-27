import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LearningsBrowser } from "@/components/member-pages/LearningsBrowser";
import { PageFrame } from "@/components/member-pages/PageFrame";
import { requireViewer } from "@/lib/auth";
import { loadLearnings } from "@/lib/member-pages";
import { sectionOpen } from "@/lib/sections";
import "../../styles/member.css";
import "../../styles/member-rank.css";
import "../../styles/member-pages.css";

export const metadata: Metadata = {
  title: "Learnings · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

const one = (v: string | string[] | undefined) => (typeof v === "string" ? v.slice(0, 60) : null);

/* Learning picks from our admins, with the member's own progress. Open only when the section is open; else 404. */
export default async function LearningsPage({ searchParams }: { searchParams: Promise<{ topic?: string | string[]; level?: string | string[] }> }) {
  const { supabase } = await requireViewer("/dashboard/learnings");
  if (!(await sectionOpen(supabase, "learnings"))) notFound();
  const [{ items, failed }, sp] = await Promise.all([loadLearnings(supabase), searchParams]);
  return (
    <PageFrame title="Learnings" intro="Short courses picked by our admins, to learn at your own pace.">
      {failed
        ? <p className="md-notice" role="status">We couldn&apos;t load the learning picks just now. Please refresh in a moment.</p>
        : <LearningsBrowser items={items} initialTopic={one(sp.topic)} initialLevel={one(sp.level)} />}
    </PageFrame>
  );
}
