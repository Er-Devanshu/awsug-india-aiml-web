import { site } from "@/lib/site";
import { NewTab } from "@/components/NewTab";
import { Icon } from "@/components/Icon";
import { DaysUntil } from "@/components/DaysUntil";
import { dateLabel, daySteps, formatLabel, pastInOrder, timeLabel, type HackathonsContent } from "@/lib/hackathons";
import { DayStepper } from "./DayStepper";
import { EmptyTable } from "./EmptyTable";

/** Big day number and month for a date block, in India time. */
const dateParts = (iso: string) => {
  const d = new Date(iso);
  const f = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", { ...o, timeZone: "Asia/Kolkata" });
  return { day: f({ day: "numeric" }), month: f({ month: "short" }).replace("Sept", "Sep"), year: f({ year: "numeric" }), weekday: f({ weekday: "long" }) };
};

/**
 * The Hackathons page, used by /hackathons (real content) and /preview/hackathons (sample content): the next
 * hackathon (or a plain line that the first will be announced here), the day to move through, and past hackathons
 * with what each team built. Styles: app/styles/hackathons.css, all under .hk.
 */
export function HackathonsView({ content }: { content: HackathonsContent }) {
  const n = content.next;
  const past = pastInOrder(content.past);
  const steps = daySteps(n?.schedule).map((s) => ({ id: s.id, n: s.n, title: s.title, text: s.text, time: s.at ? timeLabel(s.at) : undefined }));
  const d = n ? dateParts(n.startsAt) : null;

  return (
    <div className="hk">
      <header className="hk-head">
        <div className="wrap">
          <h1 className="hk-h1">Hackathons</h1>
          <p className="hk-lede">Small teams, one day, one problem to solve on AWS. The aim is something that works by the time the clock stops.</p>
        </div>
      </header>

      <section className="hk-next" aria-labelledby="hk-next-title">
        <div className="wrap">
          {n && d ? (
            <article className="hk-card">
              <div className="hk-date" aria-hidden="true">
                <span className="hk-date-w">{d.weekday}</span>
                <span className="hk-date-d">{d.day}</span>
                <span className="hk-date-m">{d.month} {d.year}</span>
              </div>
              <div className="hk-card-body">
                <h2 id="hk-next-title" className="hk-card-title">{n.title}</h2>
                <p className="hk-card-theme">{n.theme}</p>
                <dl className="hk-facts">
                  <div><dt><Icon name="calendar" className="hk-fact-ic" />Date</dt><dd><time dateTime={n.startsAt}>{dateLabel(n.startsAt)}</time><DaysUntil iso={n.startsAt} /></dd></div>
                  <div><dt><Icon name="clock" className="hk-fact-ic" />Time</dt><dd>{timeLabel(n.startsAt)} to {timeLabel(n.endsAt)}, India time</dd></div>
                  <div><dt><Icon name={n.format === "virtual" ? "laptop" : "pin"} className="hk-fact-ic" />Where</dt><dd>{formatLabel(n)}</dd></div>
                </dl>
              </div>
            </article>
          ) : (
            <div className="hk-empty">
              <EmptyTable className="hk-empty-art" />
              <div>
                <h2 id="hk-next-title" className="hk-empty-title">The first hackathon will be announced here.</h2>
                <p className="hk-empty-text">
                  Dates go to the group first. <a href={site.meetupUrl} target="_blank" rel="noopener">Follow us on Meetup<NewTab /></a> to hear when one is planned.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="hk-daysec" aria-labelledby="hk-day-title">
        <div className="wrap">
          <h2 id="hk-day-title" className="hk-h2">How the day goes</h2>
          <p className="hk-day-intro">{n ? "Move along the day to see each part. Times are for the next hackathon." : "Move along the day to see each part."}</p>
          <DayStepper steps={steps} />
        </div>
      </section>

      {past.length > 0 && (
        <section className="hk-past" aria-labelledby="hk-past-title">
          <div className="wrap">
            <h2 id="hk-past-title" className="hk-h2">Past hackathons</h2>
            <ul className="hk-past-list">
              {past.map((h) => (
                <li key={h.id} className="hk-past-item">
                  <div className="hk-past-head">
                    <h3 className="hk-past-title">{h.title}</h3>
                    <p className="hk-past-meta"><time dateTime={h.startsAt}>{dateLabel(h.startsAt)}</time> · {formatLabel(h)}</p>
                    <p className="hk-past-theme">{h.theme}</p>
                  </div>
                  <ul className="hk-projects" aria-label={`Teams at ${h.title}`}>
                    {h.projects.map((p) => (
                      <li key={p.team} className={p.stoodOut ? "hk-proj hk-proj--out" : "hk-proj"}>
                        <h4 className="hk-proj-team">{p.team}</h4>
                        <p className="hk-proj-built">{p.built}</p>
                        <p className="hk-proj-who">{p.members.join(", ")}</p>
                        {p.stoodOut && <p className="hk-proj-out"><Icon name="check" className="hk-proj-ic" />Stood out</p>}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
