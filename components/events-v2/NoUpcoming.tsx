import { site } from "@/lib/site";
import { QuestTicket } from "./art";
import { Button } from "./Button";

/**
 * The top of /events when nothing is scheduled (or the Meetup feed didn't load): a ticket emblem, a short note,
 * the page's one Meetup call to action and a link down to past sessions. Rendered only when it is needed:
 * by the server when there is no upcoming event, by NextFeature in the browser when the last one ends.
 */
export function NoUpcoming({ failed = false }: { failed?: boolean }) {
  return (
    <div className="evq evq--none">
      <QuestTicket className="evq-none-art" />
      <div className="evq-body">
        <h2 className="evq-title">{failed ? "Upcoming events didn’t load" : "Nothing scheduled right now"}</h2>
        <p className="evq-sum">
          {failed
            ? "Meetup didn’t answer just now. The group page lists every upcoming session, and past ones are below."
            : "New sessions go on Meetup first. Follow the group there to hear about the next one, or look back at past sessions below."}
        </p>
        <div className="evq-actions">
          <Button href={site.meetupUrl} size="lg" arrow>Follow the group on Meetup</Button>
          <Button href="#sessions" variant="secondary" size="lg">See past sessions</Button>
        </div>
      </div>
    </div>
  );
}
