import { Hero } from "@/components/Hero";
import { UpcomingEvents, Testimonials } from "@/components/HomeSections";
import { FocusAreas } from "@/components/FocusAreas";
import { pageMeta } from "@/lib/seo";
import { getCommunity } from "@/lib/meetup-page";
import { formatKpi } from "@/lib/format";

/** The member count in the description is the same live, rounded figure as the KPI strip. */
export async function generateMetadata() {
  const members = formatKpi((await getCommunity()).members, "members").full;
  return pageMeta("/", "AWS User Group India AI/ML: free AI/ML meetups on AWS",
    `A free, community-run group of ${members} members learning AI, ML and generative AI on AWS. Join online sessions and in-person meetups across India.`);
}

// Events come live from Meetup; read once a day (lib/meetup.ts). The page checks hourly, so a failed read is retried soon.
export const revalidate = 3600;

export default function HomePage() {
  return (
    <>
      <Hero />
      <UpcomingEvents />
      <FocusAreas />
      <Testimonials />
    </>
  );
}
