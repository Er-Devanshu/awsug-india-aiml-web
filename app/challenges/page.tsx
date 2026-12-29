import { notFound } from "next/navigation";
import { pageIsOpen } from "@/lib/public-pages";
import { pageMeta } from "@/lib/seo";
import { REAL } from "@/lib/challenges";
import { ChallengesView } from "@/components/challenges/ChallengesView";

export const metadata = pageMeta("/challenges", "AWS AI/ML challenges · AWS User Group India AI/ML",
  "Build one thing at a time with AWS AI/ML services: read the brief, build it your way, share a link before it closes and see what everyone else made.");

/* Off (404) until the Super admin switches it on in /super. Content: lib/challenges.ts (REAL, empty until the team
   sets the first challenge). The same view with sample content is at /preview/challenges (local only). */
export default async function ChallengesPage() {
  if (!(await pageIsOpen("challenges"))) notFound();
  return <ChallengesView content={REAL} />;
}
