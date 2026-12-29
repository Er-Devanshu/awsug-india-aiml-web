import { notFound } from "next/navigation";
import { pageIsOpen } from "@/lib/public-pages";
import { pageMeta } from "@/lib/seo";
import { REAL } from "@/lib/hackathons";
import { HackathonsView } from "@/components/hackathons/HackathonsView";

export const metadata = pageMeta("/hackathons", "AWS AI/ML hackathons · AWS User Group India AI/ML",
  "Small teams, one day, one problem, built on AWS. See how the day runs, when the next hackathon is and what teams built before.");

/* Off (404) until the Super admin switches it on in /super. Content: lib/hackathons.ts (REAL, empty until the team
   plans the first hackathon). The same view with sample content is at /preview/hackathons (local only). */
export default async function HackathonsPage() {
  if (!(await pageIsOpen("hackathons"))) notFound();
  return <HackathonsView content={REAL} />;
}
