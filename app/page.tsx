import { Hero } from "@/components/Hero";
import { UpcomingEvents, Community, Testimonials } from "@/components/HomeSections";
import { FocusAreas } from "@/components/FocusAreas";

// Events come live from Meetup; rebuild this page at most once every 24 hours (lib/meetup.ts).
export const revalidate = 86400;

export default function HomePage() {
  return (
    <>
      <Hero />
      <UpcomingEvents />
      <FocusAreas />
      <Community />
      <Testimonials />
    </>
  );
}
