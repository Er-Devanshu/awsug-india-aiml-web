import { fetchMeetupEvents } from "@/lib/meetup";
import { notFound } from "next/navigation";
import { visiblePages } from "@/lib/pages";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { fromMeetup, fromPast, splitEvents, type EventItem } from "@/lib/events";
import { getPastEvents } from "@/lib/meetup-page";
import { coverFor, goingFor } from "@/lib/event-images";
import { eventsSchema, jsonLd, pageMeta } from "@/lib/seo";
import { NextUpCard, speakerFrom } from "@/components/events-v2/NextUpCard";
import { EventsBrowser } from "@/components/events-v2/EventsBrowser";
import { NoUpcoming } from "@/components/events-v2/NoUpcoming";
import { NextFeature } from "@/components/events-v2/NextFeature";
import { HeroDeck } from "@/components/events-v2/HeroDeck";
import { deckCards } from "@/lib/deck";
import { FormatEmblem } from "@/components/events-v2/FormatEmblem";
import { InView } from "@/components/events-v2/InView";
import Image from "next/image";
import type { CSSProperties } from "react";
import { BrushSwash } from "@/components/events-v2/art";
import { eventsFonts } from "@/components/events-v2/fonts";
import "../styles/events-v2.css";

export const metadata = pageMeta("/events", "AWS AI/ML events in India, virtual and in-person",
  "Upcoming and past AWS User Group India AI/ML events: virtual and in-person events on generative AI, agents, ML and data on AWS. See dates and RSVP.");

// Upcoming events come live from Meetup, re-read every 5 minutes (REFRESH.events in lib/refresh.ts; keep the two equal).
export const revalidate = 300;

/**
 * "What to expect": the three kinds of session, each on its own stock photo with a hexagon emblem. Tech talks (the most
 * common kind) lead; the other two support. The photos are Unsplash mood imagery of strangers (public/images/CREDITS.md),
 * so the section says so and nothing captions them as ours. Crops in public/images/v3/; Home shows event-speaker.jpg in full, so tech talks use its 16:9 hero crop.
 * `sizes` follows the grid in events-v2.css (.evk-grid): lead about 60% of the wrap, the others about 40%, thumbnails on phones.
 */
const formats = [
  {
    id: "talks", title: "Tech talks", text: "One topic in depth, then time for your questions.", icon: "mic",
    photo: { src: "/images/v3/tech-talks-photo.webp", width: 1200, height: 800, alt: "A speaker on stage talking to a large seated audience" },
    sizes: "(min-width: 1024px) 60vw, (min-width: 768px) 92vw, 100vw",
  },
  {
    id: "build", title: "Hands-on sessions", text: "Build along on your laptop, or just follow along.", icon: "laptop",
    photo: { src: "/images/v3/hands-on-photo.webp", width: 1600, height: 1067, alt: "People working on laptops around a shared table" },
    sizes: "(min-width: 1024px) 40vw, (min-width: 768px) 46vw, 9rem",
  },
  {
    id: "meet", title: "Meetups", text: "In person, so far in Ahmedabad and Gandhinagar.", icon: "users",
    photo: { src: "/images/v3/meetups-photo.webp", width: 1600, height: 1067, alt: "People standing and chatting at an informal gathering" },
    sizes: "(min-width: 1024px) 40vw, (min-width: 768px) 46vw, 9rem",
  },
] as const;

/* Marks the page as running JS before first paint, so the dealt banners can start hidden and deal in (events-v2.css,
   .evx2-js). Set on <html> (rendered with suppressHydrationWarning), never on a React element, so hydration matches. */
const JS_FLAG = `document.documentElement.classList.add("evx2-js")`;

/**
 * /events, the redesigned page (components/events-v2/, app/styles/events-v2.css), inside the site's own header and
 * footer. Everything it adds is scoped to the root .evx2, so no other page changes.
 */
export default async function EventsPage() {
  const visible = await visiblePages();
  if (!visible.includes("events")) notFound(); // switched off by a Community Leader
  const [raw, pastList] = await Promise.all([fetchMeetupEvents(), getPastEvents()]);
  // Feed events carry their Meetup "going" count as attendees (like components/StatsBar.tsx), so one that ends keeps its
  // RSVPs in Past. Upcoming sessions never show it (components/events-v2/EventRow.tsx).
  const feed: EventItem[] = await Promise.all((raw ?? []).map(fromMeetup).map(async (e) => {
    const [image, attendees] = await Promise.all([coverFor(e), goingFor(e)]);
    return { ...e, image, attendees };
  }));
  const past: EventItem[] = await Promise.all(pastList.map(fromPast).map(async (e) => ({ ...e, image: await coverFor(e) })));
  const renderedAt = Date.now();
  const split = splitEvents(feed, past, renderedAt);
  const upcoming = split.upcoming;
  const featured = upcoming.slice(0, 3);
  const deck = deckCards(split.upcoming, split.past);
  const speaker = (e: EventItem) => speakerFrom((raw ?? []).find((r) => r.url === e.url)?.description ?? "");

  return (
    <div className={`evx evx2 ${eventsFonts}`}>
      <script dangerouslySetInnerHTML={{ __html: JS_FLAG }} />
      {upcoming.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(eventsSchema(upcoming))} />}

      {/* On phones the next session comes straight after the title: .evx-hero and .evx-hero-row dissolve (display:
          contents, plain divs) and .evx-hero-more (the changing banner stack) drops below the ticket (events-v2.css). */}
      <div className="evx-hero">
        <div className="wrap evx-hero-row">
          <section className="evx-hero-copy" aria-labelledby="evx-title">
            <h1 id="evx-title" className="evx-h1"><span className="evx-h1-word">Events<BrushSwash className="evx-h1-paint" /></span></h1>
            <p className="evx-lede">Talks, hands-on builds and meetups, virtual and in-person, open to anyone in India.</p>
          </section>
          <div className="evx-hero-more">
            {deck.length > 0 && <HeroDeck cards={deck} />}
          </div>
        </div>
      </div>

      <section id="next-session" className="evx-next" aria-label="Next session">
        <div className="wrap">
          <NextFeature
            events={featured.map((e) => ({ startsAt: e.startsAt, endsAt: e.endsAt }))}
            features={featured.map((e) => <NextUpCard key={e.id} e={e} speaker={speaker(e)} />)}
            empty={<NoUpcoming failed={!raw} />}
          />
        </div>
      </section>

      <section id="sessions" className="evx-main" aria-labelledby="evx-browse-title">
        <div className="wrap">
          <EventsBrowser feed={feed} past={past} renderedAt={renderedAt} />
        </div>
      </section>

      <section className="evx-kinds" aria-labelledby="evx-kinds-title">
        <div className="wrap">
          <div className="evk-head">
            <h2 id="evx-kinds-title" className="evx-h2 evx-kinds-h">What to expect</h2>
            <p className="evk-intro"><span>Three kinds of session.</span> <span>Virtual and in-person, across India.</span></p>
          </div>
          <InView as="ul" className="evk-grid">
            {formats.map((f, i) => (
              <li key={f.id} className={`evk evk--${f.id}`} style={{ "--i": i } as CSSProperties}>
                <div className="evk-photo">
                  <Image src={f.photo.src} alt={f.photo.alt} fill sizes={f.sizes} className="evk-img" />
                </div>
                <div className="evk-plate">
                  <FormatEmblem icon={f.icon} />
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              </li>
            ))}
          </InView>
          <p className="evk-note">Stock photos, not from our sessions.</p>
          {visible.includes("contact") && (
            <p className="evk-next">Have something to share? <Link href="/contact#faq-taking-part" className="evk-next-a">Apply to speak <Icon name="arrow" className="evk-next-ic" /></Link></p>
          )}
        </div>
      </section>
    </div>
  );
}
