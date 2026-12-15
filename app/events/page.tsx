import Image from "next/image";
import { fetchMeetupEvents } from "@/lib/meetup";
import { fromMeetup, fromPast, splitEvents, type EventItem } from "@/lib/events";
import { NextUpCard, speakerFrom } from "@/components/NextUpCard";
import { UntilEnded } from "@/components/UntilEnded";
import { getPastEvents } from "@/lib/meetup-page";
import { coverFor } from "@/lib/event-images";
import { eventsSchema, jsonLd, pageMeta } from "@/lib/seo";
import { Icon } from "@/components/Icon";
import { EventsBrowser } from "@/components/EventsBrowser";
import talksPhoto from "@/public/images/events-tech-talks.jpg";
import handsPhoto from "@/public/images/events-hands-on.jpg";
import meetupsPhoto from "@/public/images/events-meetups.jpg";

export const metadata = pageMeta("/events", "AWS AI/ML events and meetups in India, online and in person",
  "Upcoming and past AWS User Group India AI/ML events: online sessions and meetups on generative AI, agents, ML and data on AWS. See dates and RSVP.");

// Upcoming events come live from Meetup; read once a day (lib/meetup.ts). The page checks hourly, so a failed read is retried soon.
export const revalidate = 3600;

/** Photo tiles under the grid. Stock photos used only here (see public/images/CREDITS.md), not from our own events. */
const highlights = [
  { label: "Tech talks", icon: "mic", photo: talksPhoto },
  { label: "Hands-on sessions", icon: "laptop", photo: handsPhoto },
  { label: "Community meetups", icon: "users", photo: meetupsPhoto },
];

export default async function EventsPage() {
  const [raw, pastList] = await Promise.all([fetchMeetupEvents(), getPastEvents()]);
  const withCovers = (list: EventItem[]) => Promise.all(list.map(async (e) => ({ ...e, image: await coverFor(e) })));
  const feed = await withCovers((raw ?? []).map(fromMeetup));
  const past = await withCovers(pastList.map(fromPast));
  const renderedAt = Date.now();
  const split = splitEvents(feed, past, renderedAt);
  // The top card: the next event, or the most recent held one when nothing is scheduled.
  const isNext = split.upcoming.length > 0;
  const feature = split.upcoming[0] ?? split.past.find((e) => !e.cancelled);
  const speaker = feature && speakerFrom((raw ?? []).find((r) => r.url === feature.url)?.description ?? "");

  return (
    <div className="evp">
      {split.upcoming.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(eventsSchema(split.upcoming))} />}
      <header className="evp-head">
        <div className="wrap evp-head-grid">
          <div className="evp-head-copy">
            <h1 className="evp-h1">Community Events</h1>
            <p className="evp-lede">Online sessions and in-person meetups on AI, ML and data on AWS, across India.</p>
          </div>
          {feature && (isNext ? <UntilEnded e={feature}><NextUpCard e={feature} isNext speaker={speaker} /></UntilEnded> : <NextUpCard e={feature} isNext={false} speaker={speaker} />)}
        </div>
      </header>

      <section className="evp-main" aria-label="All events">
        <div className="wrap">
          <EventsBrowser feed={feed} past={past} renderedAt={renderedAt} failed={!raw} />
        </div>
      </section>

      <section className="evp-hl" aria-labelledby="evp-hl-title">
        <div className="wrap">
          <h2 id="evp-hl-title" className="evp-hl-title">What to expect</h2>
          <ul className="evp-hl-grid">
            {highlights.map((h) => (
              <li key={h.label} className="evp-hl-tile">
                <Image src={h.photo} alt="" fill loading="lazy" sizes="(max-width: 639px) 100vw, 33vw" />
                <span><Icon name={h.icon} className="size-6" />{h.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
