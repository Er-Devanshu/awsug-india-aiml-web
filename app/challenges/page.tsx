import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";

export const metadata: Metadata = { title: "Challenges · AWS User Group India AI/ML" };

export default function ChallengesPage() {
  return (
    <PageIntro eyebrow="Learn by building" title="Challenges" soon>
      Hands-on AI/ML challenges on AWS, with levels and badges as you progress. The first challenges will be announced on Meetup.
    </PageIntro>
  );
}
