import { site } from "@/lib/site";
import { NewTab } from "@/components/NewTab";
import { Icon } from "@/components/Icon";
import { dayLabel, dayTimeLabel, pastInOrder, type ChallengesContent } from "@/lib/challenges";
import { Countdown } from "./Countdown";
import { FlowDrawing } from "./FlowDrawing";
import { EmptyBrief } from "./EmptyBrief";

const FLOW = [
  { title: "The brief", text: "What to build, which AWS service it uses, the level and the closing date." },
  { title: "Build", text: "Make it your way, in your own AWS account, at your own pace." },
  { title: "Send", text: "Before it closes, share a link to your work. The team says where when the challenge opens." },
  { title: "Results", text: "Shared builds are listed here by username, with what each one made." },
];

/**
 * The Challenges page, used by /challenges (real content) and /preview/challenges (sample content). The open
 * challenge is the page: its brief, the time left and what to send. Then how a challenge goes, then past challenges
 * with results by username. With nothing set yet it says the first challenge will be announced here.
 * Styles: app/styles/challenges.css, all under .chl.
 */
export function ChallengesView({ content }: { content: ChallengesContent }) {
  const c = content.current;
  const past = pastInOrder(content.past);

  return (
    <div className="chl">
      <header className="chl-head">
        <div className="wrap">
          <h1 className="chl-h1">Challenges</h1>
          <p className="chl-lede">One thing to build at a time, on AWS. Make it your way, share a link, then see how everyone else went about it.</p>
        </div>
      </header>

      <section className="chl-now" aria-labelledby="chl-now-title">
        <div className="wrap">
          {c ? (
            <article className="chl-brief">
              <div className="chl-brief-main">
                <h2 id="chl-now-title" className="chl-brief-title">{c.title}</h2>
                <dl className="chl-facts">
                  <div><dt>Topic</dt><dd>{c.topic.service}</dd></div>
                  <div><dt>Level</dt><dd>{c.level}</dd></div>
                </dl>
                <div className="chl-brief-cols">
                  <div>
                    <h3 className="chl-h3">What to build</h3>
                    <p>{c.build}</p>
                  </div>
                  <div>
                    <h3 className="chl-h3">Why it helps</h3>
                    <p>{c.why}</p>
                  </div>
                </div>
                <p className="chl-service"><Icon name="cloud" className="chl-service-ic" /><span><b>{c.topic.service}</b> {c.topic.does}</span></p>
              </div>
              <aside className="chl-stub" aria-label="Time left and what to send">
                <h3 className="chl-h3">Time left</h3>
                <Countdown opensAt={c.opensAt} closesAt={c.closesAt} />
                <p className="chl-closes">Closes <time dateTime={c.closesAt}>{dayTimeLabel(c.closesAt)}</time>, India time</p>
                <div className="chl-send">
                  <h3 className="chl-h3">What to send</h3>
                  <p>{c.send}</p>
                  <p className="chl-send-how">No form here: the team shares where to send it when the challenge opens.</p>
                </div>
              </aside>
            </article>
          ) : (
            <div className="chl-empty">
              <EmptyBrief className="chl-empty-art" />
              <div>
                <h2 id="chl-now-title" className="chl-empty-title">The first challenge will be announced here.</h2>
                <p className="chl-empty-text">
                  Challenges are shared with the group first. <a href={site.meetupUrl} target="_blank" rel="noopener">Follow us on Meetup<NewTab /></a> to hear when one opens.
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="chl-how" aria-labelledby="chl-how-title">
        <div className="wrap">
          <h2 id="chl-how-title" className="chl-h2">How a challenge goes</h2>
          <div className="chl-how-body">
            <FlowDrawing />
            <ol className="chl-steps">
              {FLOW.map((s, i) => (
                <li key={s.title}>
                  <span className="chl-step-n" aria-hidden="true">{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {past.length > 0 && (
        <section className="chl-past" aria-labelledby="chl-past-title">
          <div className="wrap">
            <h2 id="chl-past-title" className="chl-h2">Past challenges</h2>
            <ul className="chl-past-list">
              {past.map((p) => (
                <li key={p.id} className="chl-past-item">
                  <div className="chl-past-head">
                    <h3 className="chl-past-title">{p.title}</h3>
                    <p className="chl-past-meta">
                      {p.topic.service} · {p.level} · Closed <time dateTime={p.closesAt}>{dayLabel(p.closesAt)}</time>
                    </p>
                    <p className="chl-past-build">{p.build}</p>
                  </div>
                  <div className="chl-results">
                    <h4 className="chl-results-title">{p.results.length === 1 ? "1 build shared" : `${p.results.length} builds shared`}</h4>
                    <ul>
                      {p.results.map((r) => (
                        <li key={r.username} className={r.picked ? "chl-res chl-res--picked" : "chl-res"}>
                          <span className="chl-res-user">{r.username}</span>
                          <span className="chl-res-built">{r.built}</span>
                          {r.picked && <span className="chl-res-pick"><Icon name="check" className="chl-res-ic" />Picked by the team</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
