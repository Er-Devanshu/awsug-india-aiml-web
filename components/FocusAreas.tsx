import { SectionHead } from "./HomeSections";
import { ServicesMap } from "./services-map/ServicesMap";
import { fetchMeetupEvents } from "@/lib/meetup";
import { getPastEvents } from "@/lib/meetup-page";
import { fromMeetup, fromPast, splitEvents } from "@/lib/events";
import { sessionLinks } from "@/lib/session-links";

/**
 * "What we build with" (home page): the six focus areas as a clickable map of AWS services
 * (components/services-map/, brought over from the redesign). The four build steps of an AI app, numbered in order,
 * with Responsible AI as a band over every step and Cloud & MLOps as a band under every step. Pick an area and the
 * panel beside it (in the same card) shows its AWS services. The data lives in `focus` in lib/site.ts, so adding a service is a one-line change.
 * Under each area, up to two of our own sessions (upcoming first, then held) whose title names that topic, from the
 * same Meetup data as /events (lib/session-links.ts). Styles: app/styles/services-map.css.
 */
export async function FocusAreas() {
  const [raw, pastList] = await Promise.all([fetchMeetupEvents(), getPastEvents()]);
  const split = splitEvents((raw ?? []).map(fromMeetup), pastList.map(fromPast));
  const sessions = sessionLinks(split.upcoming, split.past);
  return (
    <section className="sk-sec" aria-labelledby="fx-title">
      <div className="wrap">
        <SectionHead id="fx-title" title="What we build with" icon="layers" />
        <p className="sk-lede">The AWS services we talk about, in the order you would use them to build an AI app. We add new ones as AWS releases them. Pick an area to see its services.</p>
        <ServicesMap sessions={sessions} />
      </div>
    </section>
  );
}
