import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { visiblePages } from "@/lib/pages";
import { Icon } from "@/components/Icon";
import { Reveal } from "@/components/Reveal";
import { leaders, site } from "@/lib/site";
import { AnimatedLogo } from "@/components/AnimatedLogo";
import { BrandIcon } from "@/components/BrandIcon";
import { AboutSkyline } from "@/components/AboutSkyline";
import { IndiaMap } from "@/components/IndiaMap";
import { pageMeta } from "@/lib/seo";
import { NewTab } from "@/components/NewTab";
import { GoalArt, type GoalArtName } from "@/components/about/GoalArt";
import { GoalMotion } from "@/components/about/GoalMotion";

export const metadata = pageMeta("/about", "About AWS User Group India AI/ML: mission, goals and team",
  "Meet the people behind AWS User Group India AI/ML, an official AWS User Group for AI, ML, GenAI and data on AWS, led by the community. See our mission, goals and how we differ.");

/* Mission, vision and goals: approved by Devanshu on 9 Dec 2026 (9 Dec 2026, 07:57). */
const MISSION = "To build India's most active AI/ML community on AWS, where builders learn together, share openly and grow through each other.";
const VISION = "Every AI/ML builder in India has a community to learn from, a place to showcase their work and a path to grow, wherever they are.";
const GOALS = [
  { art: "learn", title: "Learn together", text: "Hands-on sessions, workshops and peer learning, from beginner to production." },
  { art: "network", title: "Network", text: "Connect builders, practitioners and experts across India." },
  { art: "stage", title: "Showcase builders", text: "Give members a stage to share what they build and give first-time speakers a start." },
  { art: "library", title: "Keep the knowledge", text: "One place where every session, resource and learning path stays available." },
  { art: "climb", title: "Grow with challenges", text: "Challenges, quizzes and recognition that reward people for learning and contributing." },
] satisfies { art: GoalArtName; title: string; text: string }[];

/* What makes us different. "Others" describes AWS User Groups in general, fairly. */
const COMPARE = [
  { icon: "target", label: "Primary focus", us: "AI, ML, GenAI and data on AWS", them: "The full range of AWS topics" },
  { icon: "globe", label: "Reach", us: "All of India, virtual and in person", them: "Usually one city or region" },
  { icon: "code", label: "Content format", us: "Hands-on demos and real use cases", them: "Talks across many AWS services" },
  { icon: "users", label: "Community profile", us: "Builders, data scientists, ML engineers and students", them: "AWS developers of every kind" },
  { icon: "layers", label: "Approach", us: "Practitioner-led, with members teaching members", them: "Varies from group to group" },
  { icon: "laptop", label: "Home on the web", us: "Our own site, with every event in one place", them: "Usually a Meetup page" },
];

const PRESENCE = [
  { icon: "calendar", title: "Events across India", text: "Virtual and in-person events that anyone in India can join" },
  { icon: "users", title: "Diverse community", text: "Students, career changers, researchers and engineers" },
  { icon: "handshake", title: "Collaborations", text: "Companies and colleges can host or support a session" },
  { icon: "pin", title: "Expanding presence", text: "More in-person meetups where members gather" },
];

/** Rising dots in the last banner: position (%), size (px), duration (s) and start (s, negative so some are already on their way). */
const DOTS = [[4, 3, 11, -2], [11, 2, 8, -5], [19, 4, 13, -9], [27, 2, 9, -1], [36, 3, 12, -7], [44, 2, 10, -4], [52, 3, 9, -6], [59, 4, 14, -11], [66, 2, 8, -3], [72, 3, 11, -8], [79, 5, 13, -5], [85, 2, 9, -2], [91, 4, 12, -10], [96, 3, 10, -6]];

/** The logo's hexagon with rounded corners, in a 200 × 230 box. Frames the organisers. */
const HEX = "M82.7 10Q100 0 117.3 10L182.7 47.5Q200 57.5 200 77.5L200 152.5Q200 172.5 182.7 182.5L117.3 220Q100 230 82.7 220L17.3 182.5Q0 172.5 0 152.5L0 77.5Q0 57.5 17.3 47.5Z";

/** Slanted frame with rounded corners for the two leaders, in a 250 × 230 box. */
const SLANT = "M66 24.8Q74 0 100 0L224 0Q250 0 242 24.8L184 205.2Q176 230 150 230L26 230Q0 230 8 205.2Z";

/** One person: photo or initials in a frame, name, title and what they look after. Leaders get the slanted frame, organisers the logo's hexagon. */
function Person({ l, i, lead = false }: { l: (typeof leaders)[number]; i: number; lead?: boolean }) {
  return (
    <li style={{ "--i": i } as React.CSSProperties}>
      <div className="tm-person">
        <div className={`tm-frame ${lead ? "tm-slant" : "tm-hex"}`}>
          <svg viewBox={lead ? "0 0 250 230" : "0 0 200 230"} aria-hidden="true"><path d={lead ? SLANT : HEX} /></svg>
          {l.photo
            ? <div className="tm-cut"><Image className="tm-photo" src={l.photo} alt="" width={1200} height={900} sizes={lead ? "420px" : "240px"} /></div>
            : <span aria-hidden="true">{l.initials}</span>}
        </div>
        <div className="tm-id">
          <h4>{l.name}</h4>
          <p>{l.role}</p>
        </div>
        <ul className="tm-focus" aria-label={`${l.name} looks after`}>
          {l.focus.map((f) => (
            <li key={f.label}>{f.brand ? <BrandIcon name={f.icon} className="size-[18px]" /> : <Icon name={f.icon} className="size-[22px]" />}{f.label}</li>
          ))}
        </ul>
      </div>
    </li>
  );
}

export default async function AboutPage() {
  const visible = await visiblePages();
  if (!visible.includes("about")) notFound(); // switched off by a Community Leader
  return (
    <div className="av">
      {/* 1. Header */}
      <header className="av-head">
        <div className="wrap av-head-grid">
          <div className="av-head-copy av-rise">
            <h1 className="av-h1">AWS User Group <span>India – AI/ML</span></h1>
            <p className="av-lede">
              AWS User Group India AI/ML is a free, official AWS User Group for AI and machine learning, led by the community and supported by AWS. Builders, learners
              and practitioners from across India meet here, at virtual and in-person events, to learn from each other and share what they build.
            </p>
          </div>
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
            <div className="av-goals av-goals-path">
              <div className="av-goals-head">
                <span className="av-tile av-tile-lg"><Icon name="layers" className="size-8" anim /></span>
                <h2 className="av-mv-title">Our Goals</h2>
              </div>
              {/* The five goals as one path: art, a numbered stop on the line, then the goal */}
              <Reveal className="av-goal-reveal">
              <GoalMotion>
              <ol className="av-goal-list">
                {GOALS.map((g, i) => (
                  <li key={g.title} style={{ "--i": i } as React.CSSProperties}>
                    <div className="av-goal-art"><GoalArt name={g.art} /></div>
                    <div className="av-goal-stop" aria-hidden="true"><span className="av-goal-node">{String(i + 1).padStart(2, "0")}</span>{i < GOALS.length - 1 && <span className="av-goal-run"><i /></span>}</div>
                    <div className="av-goal-copy">
                      <h3>{g.title}</h3>
                      <p>{g.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              </GoalMotion>
              </Reveal>
              {visible.includes("contact") && (
                <p className="av-next">Want to speak or host? <Link href="/contact#faq-taking-part" className="link-arrow link-tap">Talk to us <Icon name="arrow" className="arrow size-4" /></Link></p>
              )}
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
              <span className="av-us">Our group</span>
              <span className="av-them">Other AWS User Groups</span>
            </div>
            <dl className="av-rows">
              {COMPARE.map((r, i) => (
                <div key={r.label} className="av-row" style={{ "--i": i } as React.CSSProperties}>
                  <dt><Icon name={r.icon} className="av-row-ic" />{r.label}</dt>
                  <dd className="av-us"><small>Our group: </small>{r.us}</dd>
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
            <p className="av-body">Join our virtual events from any city in India, or meet us in person.</p>
            {visible.includes("events") && <p className="av-next"><Link href="/events" className="link-arrow link-tap">See our sessions <Icon name="arrow" className="arrow size-4" /></Link></p>}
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

      {/* 5. The people behind the community */}
      <section className="av-sec" aria-labelledby="av-team">
        <div className="wrap">
          <Reveal className="av-panel tm">
            <div className="tm-intro">
              <h2 id="av-team" className="av-h2 av-ink">The people behind the <em>community</em></h2>
            </div>
            <div className="tm-main">
              {/* Shared by all frames: the colour, and clips that follow each frame at the sides and bottom but are open at the top */}
              <svg className="tm-defs" width="0" height="0" aria-hidden="true">
                <linearGradient id="tm-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" /><stop offset="1" /></linearGradient>
                <clipPath id="tm-clip-hex" clipPathUnits="objectBoundingBox"><path d="M0 -.6H1L1.0000 0.6630Q1.0000 0.7500 0.9133 0.7933L0.5867 0.9567Q0.5000 1.0000 0.4133 0.9567L0.0867 0.7933Q0.0000 0.7500 0.0000 0.6630Z" /></clipPath>
                <clipPath id="tm-clip-slant" clipPathUnits="objectBoundingBox"><path d="M0 -.6H1V0L0.7359 0.8924Q0.7040 1.0000 0.6000 1.0000L0.1040 1.0000Q0.0000 1.0000 0.0319 0.8924L0.1954 .34H0Z" /></clipPath>
              </svg>
              <h3 className="tm-h"><Icon name="crown" className="size-8" />Leadership</h3>
              <ul className="tm-leads">
                {leaders.slice(0, 2).map((l, i) => <Person key={l.name} l={l} i={i} lead />)}
              </ul>
              <div className="tm-line" aria-hidden="true" />
              <h3 className="tm-h"><Icon name="users" className="size-8" />Organising team</h3>
              <ul className="tm-crew">
                {leaders.slice(2).map((l, i) => <Person key={l.name} l={l} i={i + 2} />)}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. The global network we belong to */}
      <section className="av-sec av-sec-last" aria-labelledby="av-network">
        <div className="wrap">
          <Reveal className="av-network">
            <span className="av-dots" aria-hidden="true">
              {DOTS.map(([x, s, d, w]) => <i key={x} style={{ "--x": `${x}%`, "--s": `${s}px`, "--d": `${d}s`, "--w": `${w}s` } as React.CSSProperties} />)}
            </span>
            <AnimatedLogo className="logo-loop logo-bold logo-on-dark av-network-logo" />
            <div className="min-w-0">
              <h2 id="av-network" className="av-network-title">Part of the global AWS User Group community</h2>
              <p>We&apos;re part of the {site.network.name} on Meetup, a network of community-run AWS User Groups around the world.</p>
            </div>
            <a className="btn btn-hero" href={site.network.url} target="_blank" rel="noopener">See the network <Icon name="arrow" className="arrow size-[18px]" /><NewTab /></a>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
