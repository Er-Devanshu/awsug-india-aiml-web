import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { previewAllowed } from "@/lib/public-pages";
import { SAMPLE } from "@/lib/challenges";
import { PreviewLine } from "@/components/preview/PreviewLine";
import { ChallengesView } from "@/components/challenges/ChallengesView";

export const metadata: Metadata = { title: "Challenges preview (sample content)", robots: { index: false, follow: false } };

/* Read at request time: the live build answers 404, and the sample dates sit around today so the countdown runs. */
export const dynamic = "force-dynamic";

export default function ChallengesPreview() {
  if (!previewAllowed()) notFound();
  return (
    <>
      <PreviewLine />
      <ChallengesView content={SAMPLE(Date.now())} />
    </>
  );
}
