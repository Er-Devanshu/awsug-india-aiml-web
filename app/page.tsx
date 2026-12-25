import { Hero } from "@/components/Hero";
import { UpcomingEvents, Testimonials } from "@/components/HomeSections";
import { FocusAreas } from "@/components/FocusAreas";
import { MemberLikes } from "@/components/likes/MemberLikes";
import { site } from "@/lib/site";
import { pageMeta } from "@/lib/seo";
import { getCommunity } from "@/lib/meetup-page";
import { formatKpi } from "@/lib/format";

/** The member count in the description is the same live, rounded figure as the KPI strip. */
export async function generateMetadata() {
  const members = formatKpi((await getCommunity()).members, "members").full;
  return pageMeta("/", "AWS User Group India AI/ML: free AI/ML meetups on AWS",
    `A free, official AWS User Group of ${members} members learning AI, ML and generative AI on AWS, led by the community. Join online sessions and in-person meetups across India.`);
}

// Events come live from Meetup, re-read every 10 minutes (REFRESH.events in lib/refresh.ts; keep the two equal).
export const revalidate = 600;

export default function HomePage() {
  return (
    <>
      <Hero />
      <UpcomingEvents />
      <FocusAreas />
      <MemberLikes />
      {/* Off until real quotes exist: site.showTestimonials in lib/site.ts */}
      {site.showTestimonials && <Testimonials />}
    </>
  );
}
