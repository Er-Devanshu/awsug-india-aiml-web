import { Hero } from "@/components/Hero";
import { UpcomingEvents, Testimonials } from "@/components/HomeSections";
import { FocusAreas } from "@/components/FocusAreas";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta("/", "AWS User Group India AI/ML · Learn, build and share AI/ML on AWS",
  "The official website of AWS User Group India AI/ML: a free, community-run group of 3,000+ builders learning AI, ML and generative AI on AWS through online and in-person events across India.");

// Events come live from Meetup; rebuild this page at most once every 24 hours (lib/meetup.ts).
export const revalidate = 86400;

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
