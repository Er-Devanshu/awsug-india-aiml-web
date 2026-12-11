import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { leaders, site } from "@/lib/site";
import { AnimatedLogo } from "@/components/AnimatedLogo";
import { AboutSkyline } from "@/components/AboutSkyline";
import { IndiaMap } from "@/components/IndiaMap";

export const metadata: Metadata = {
  title: "About · AWS User Group India AI/ML",
  description: "AWS User Group India AI/ML is a community-run group for AI and machine learning on AWS, open to builders and learners across India.",
};

/* Mission, vision and goals: approved by Devanshu on 9 Dec 2026 (9 Dec 2026, 07:57). */
const MISSION = "To build India's most active AI/ML community on AWS, where builders learn together, share openly and grow through each other.";
const VISION = "Every AI/ML builder in India has a community to learn from, a place to showcase their work and a path to grow, wherever they are.";
const GOALS = [
  { icon: "book", title: "Learn together", text: "Hands-on sessions, workshops and peer learning, from beginner to production." },
  { icon: "users", title: "Network", text: "Connect builders, practitioners and experts across India." },
  { icon: "mic", title: "Showcase builders", text: "Give members a stage to share what they build and give first-time speakers a start." },
  { icon: "layers", title: "Keep the knowledge", text: "One place where every session, resource and learning path stays available." },
  { icon: "star", title: "Grow with challenges", text: "Challenges, quizzes and recognition that reward people for learning and contributing." },
];

/* What makes us different. "Others" describes AWS User Groups in general, fairly. */
const COMPARE = [
  { icon: "target", label: "Primary focus", us: "AI, ML, GenAI and data on AWS", them: "The full range of AWS topics" },
  { icon: "globe", label: "Reach", us: "All of India, mostly online", them: "Usually one city or region" },
  { icon: "code", label: "Content format", us: "Hands-on demos and real use cases", them: "Talks across many AWS services" },
  { icon: "users", label: "Community profile", us: "Builders, data scientists, ML engineers and students", them: "AWS developers of every kind" },
  { icon: "layers", label: "Approach", us: "Practitioner-led, with members teaching members", them: "Varies from group to group" },
  { icon: "laptop", label: "Home on the web", us: "Our own site, with a learning hub and challenges on the way", them: "Usually a Meetup page" },
];

const PRESENCE = [
  { icon: "calendar", title: "Events across India", text: "Online sessions that anyone in India can join" },
  { icon: "users", title: "Diverse community", text: "Students, career changers, researchers and engineers" },
  { icon: "handshake", title: "Collaborations", text: "Companies and colleges can host or support a session" },
  { icon: "pin", title: "Expanding presence", text: "In-person meetups planned where members gather" },
];


/* One-line bios: placeholders for Devanshu to edit. */
const BIO: Record<string, string> = {
  "Devanshu Tayal": "Organises sessions and leads the community's plans and website.",
  "Priyanka Khatri": "Organises sessions and works with speakers and members.",
};

export default function AboutPage() {
  return (
    <div className="av">
      {/* 1. Header */}
      <header className="av-head">
        <div className="wrap av-head-grid">
          <Reveal className="av-head-copy">
            <h1 className="av-h1">AWS User Group <span>India – AI/ML</span></h1>
            <p className="av-lede">
              A community-run group for AI and machine learning on AWS. Builders, learners and practitioners from across
              India meet here to learn from each other and share what they build.
            </p>
          </Reveal>
          <Reveal className="av-head-art" delay={120}><AboutSkyline /></Reveal>
        </div>
      </header>

      {/* 2. Mission, vision, goals */}
      <section className="av-sec" aria-label="Mission, vision and goals">
        <div className="wrap">
          <Reveal className="av-panel av-mvg">
            <div className="av-mv">
              <article className="av-mv-card" style={{ "--i": 0 } as React.CSSProperties}>
                <div className="av-mv-head">
                  <span className="av-tile av-tile-lg"><Icon name="target" className="size-8" anim /></span>
                  <h2 className="av-mv-title">Our Mission</h2>
                </div>
                <p className="av-mv-text">{MISSION}</p>
              </article>
              <article className="av-mv-card" style={{ "--i": 1 } as React.CSSProperties}>
                <div className="av-mv-head">
                  <span className="av-tile av-tile-lg"><Icon name="flag" className="size-8" anim /></span>
                  <h2 className="av-mv-title">Our Vision</h2>
                </div>
                <p className="av-mv-text">{VISION}</p>
              </article>
            </div>
            <div className="av-goals">
              <div className="av-goals-head">
                <span className="av-tile av-tile-lg"><Icon name="layers" className="size-8" anim /></span>
                <h2 className="av-mv-title">Our Goals</h2>
              </div>
              <ul className="av-goal-list">
                {GOALS.map((g, i) => (
                  <li key={g.title} className={i === 0 ? "av-goal-feature" : undefined} style={{ "--i": i } as React.CSSProperties}>
                    <div className="av-goal-head">
                      <span className="av-goal-tile"><Icon name={g.icon} className="av-goal-ic" anim /></span>
                      <h3>{g.title}</h3>
                    </div>
                    <p>{g.text}</p>
                    <Icon name={g.icon} className="av-watermark" />
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. What makes us different */}
      <section className="av-sec" aria-labelledby="av-diff">
        <div className="wrap av-diff">
          <Reveal className="av-diff-head">
            <h2 id="av-diff" className="av-h2">Why we&apos;re <em>different</em></h2>
          </Reveal>
          <Reveal className="av-table" delay={120}>
            <div className="av-row av-row-head" aria-hidden="true">
              <span />
              <span className="av-us">AWS UG India – AI/ML</span>
              <span className="av-them">Other AWS User Groups</span>
            </div>
            <dl className="av-rows">
              {COMPARE.map((r, i) => (
                <div key={r.label} className="av-row" style={{ "--i": i } as React.CSSProperties}>
                  <dt><Icon name={r.icon} className="av-row-ic" />{r.label}</dt>
                  <dd className="av-us"><small>AWS UG India – AI/ML: </small>{r.us}</dd>
                  <dd className="av-them"><small>Other AWS User Groups: </small>{r.them}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* 4. Nationwide presence */}
      <section className="av-sec" aria-labelledby="av-presence">
        <div className="wrap av-pres">
          <Reveal className="av-pres-copy">
            <h2 id="av-presence" className="av-h2">A growing community <em>across India</em></h2>
            <p className="av-body">Members join from all over the country. No single city is home: the community is wherever its builders are.</p>
          </Reveal>
          <Reveal className="av-map" delay={100}>
            <IndiaMap />
          </Reveal>
          <Reveal className="av-pres-list" delay={180}>
            <ul>
              {PRESENCE.map((p, i) => (
                <li key={p.title} style={{ "--i": i } as React.CSSProperties}>
                  <Icon name={p.icon} className="av-pres-ic" />
                  <span><b>{p.title}</b>{p.text}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 5. The people behind it */}
      <section className="av-sec" aria-labelledby="av-team">
        <div className="wrap">
          <Reveal className="av-panel av-team">
            <div className="av-team-head">
              <div>
                <h2 id="av-team" className="av-h2 av-ink">The people behind it</h2>
              </div>
              <p className="av-team-lede">The Community Leaders of AWS User Group India AI/ML. They plan the sessions, bring in speakers and look after the community.</p>
            </div>
            <ul className="av-people">
              {leaders.map((l, i) => (
                <li key={l.name} style={{ "--i": i } as React.CSSProperties}>
                  <div className="av-portrait" aria-hidden="true"><span>{l.initials}</span></div>
                  <div className="av-person">
                    <h3>{l.name}</h3>
                    <p className="av-role">{l.role}</p>
                    <p>{BIO[l.name]}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* 6. The global network we belong to */}
      <section className="av-sec av-sec-last" aria-labelledby="av-network">
        <div className="wrap">
          <Reveal className="av-network">
            <AnimatedLogo mark className="logo-loop logo-bold logo-on-dark av-network-logo" />
            <div className="min-w-0">
              <h2 id="av-network" className="av-network-title">Part of the global AWS User Group community</h2>
              <p>We&apos;re one of hundreds of community-run AWS User Groups around the world in the {site.network.name} on Meetup.</p>
            </div>
            <a className="btn btn-hero" href={site.network.url} target="_blank" rel="noopener">See the network <Icon name="arrow" className="arrow size-[18px]" /></a>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
