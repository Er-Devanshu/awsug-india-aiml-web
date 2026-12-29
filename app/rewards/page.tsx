import { notFound } from "next/navigation";
import { pageIsOpen } from "@/lib/public-pages";
import { rankingForViewer } from "@/lib/streaks";
import { loadStreakRanking } from "@/lib/streak-board";
import { loadPublishedResults } from "@/lib/results-board";
import { cleanLevels, REAL_LEVELS } from "@/lib/streak-levels";
import { artMap } from "@/lib/results-art";
import { viewerForAction } from "@/lib/auth";
import { pageMeta } from "@/lib/seo";
import { RewardsView } from "@/components/rewards/RewardsView";

export const metadata = pageMeta("/rewards", "Rewards Hub",
  "The longest streaks at AWS User Group India AI/ML, the latest published quiz, challenge and swag winners, and how swag works.");

/* The Rewards Hub. Off (404) until the Super admin switches it on (database page slug "results"; /results, /streaks and
   /swag redirect here, next.config.ts). Read per request: the streak board (lib/streak-board.ts) and published results
   (lib/results-board.ts) mark the visitor's own rows; either missing → that part is left out. Results show only once
   an admin publishes them; until public.published_results() exists the winners part isn't there at all. Streak levels
   (lib/streak-levels.ts) stay hidden until the owner confirms them. */
export const dynamic = "force-dynamic";

export default async function RewardsPage() {
  if (!(await pageIsOpen("results"))) notFound();
  const [raw, results, viewer] = await Promise.all([
    loadStreakRanking(),
    loadPublishedResults(),
    viewerForAction({ allowUnonboarded: true }).catch(() => null),
  ]);
  /* Only members are part of streaks and results: a team viewer (admin, super admin, community leader) gets no "your place". */
  const ranking = rankingForViewer(raw, viewer?.role ?? null);
  return <RewardsView ranking={ranking} results={results} levels={cleanLevels(REAL_LEVELS)} art={artMap()} />;
}
