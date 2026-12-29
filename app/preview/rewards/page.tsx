import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { previewAllowed } from "@/lib/public-pages";
import { SAMPLE_RANKING } from "@/lib/streaks";
import { SAMPLE_RESULTS } from "@/lib/results";
import { SAMPLE_LEVELS } from "@/lib/streak-levels";
import { artMap } from "@/lib/results-art";
import { PreviewLine } from "@/components/preview/PreviewLine";
import { RewardsView } from "@/components/rewards/RewardsView";

export const metadata: Metadata = { title: "Rewards Hub preview (sample content)", robots: { index: false, follow: false } };

/* Read at request time, so the live build answers 404. */
export const dynamic = "force-dynamic";

/* Local-only look at /rewards with sample content: SAMPLE_RANKING (lib/streaks.ts), SAMPLE_RESULTS (lib/results.ts)
   and SAMPLE_LEVELS (lib/streak-levels.ts). */
export default function RewardsPreview() {
  if (!previewAllowed()) notFound();
  return (
    <>
      <PreviewLine />
      <RewardsView ranking={SAMPLE_RANKING} results={SAMPLE_RESULTS} levels={SAMPLE_LEVELS} art={artMap()} />
    </>
  );
}
