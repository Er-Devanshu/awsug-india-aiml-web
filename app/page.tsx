import { Hero } from "@/components/Hero";
import { UpcomingEvents, Community, Testimonials } from "@/components/HomeSections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <UpcomingEvents />
      <Community />
      <Testimonials />
    </>
  );
}
