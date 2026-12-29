import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { previewAllowed } from "@/lib/public-pages";
import { SAMPLE } from "@/lib/hackathons";
import { PreviewLine } from "@/components/preview/PreviewLine";
import { HackathonsView } from "@/components/hackathons/HackathonsView";

export const metadata: Metadata = { title: "Hackathons preview (sample content)", robots: { index: false, follow: false } };

/* Read at request time: the live build answers 404, and the sample dates sit around today. */
export const dynamic = "force-dynamic";

export default function HackathonsPreview() {
  if (!previewAllowed()) notFound();
  return (
    <>
      <PreviewLine />
      <HackathonsView content={SAMPLE(Date.now())} />
    </>
  );
}
