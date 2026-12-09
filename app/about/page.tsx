import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { formatKpi } from "@/lib/format";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About · AWS User Group India AI/ML" };

export default function AboutPage() {
  const members = formatKpi(site.stats[0].value, "members").text;
  return (
    <PageIntro eyebrow="About us" title="About the community" soon>
      AWS User Group India AI/ML is a free, volunteer-run community of {members} builders on Meetup. We learn AI, ML and
      generative AI on AWS together through online and in-person events across India. Not an official AWS website.
    </PageIntro>
  );
}
