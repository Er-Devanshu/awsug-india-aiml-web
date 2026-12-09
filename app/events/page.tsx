import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { UpcomingEvents } from "@/components/HomeSections";

export const metadata: Metadata = { title: "Events · AWS User Group India AI/ML" };

export default function EventsPage() {
  return (
    <>
      <PageIntro eyebrow="What's on" title="Events" soon>
        Online sessions and in-person meetups across India. RSVP on Meetup to get the joining link and reminders.
      </PageIntro>
      <UpcomingEvents showAllLink={false} />
    </>
  );
}
