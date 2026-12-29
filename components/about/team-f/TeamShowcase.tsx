import Image from "next/image";
import Link from "next/link";
import { type leaders as Leaders, type LeaderScene } from "@/lib/site";
import { Ico, roleIcon } from "./icons";
import { ShowcaseMotion } from "./ShowcaseMotion";
import { Polaroid, POLAROID } from "./Polaroid";

type Leader = (typeof Leaders)[number];

/* Each person's card colour (owner's brief, 29 Dec 2026), keyed by their scene in lib/site.ts. */
const HUE: Record<LeaderScene, string> = {
  tech: "#8B5CF6", plan: "#B8683A", backstage: "#3B82F6", games: "#EF5A32", virtual: "#22A35A", cloud: "#6366F1", design: "#EC4899",
};

/* Eye centre and head size in each cut-out, as fractions of the file's width (public/images/team-f-portraits, rebuilt 29 Dec 2026 with one framing:
   eyes at x 600, y 340 and a 480 px head on a 1200 px-wide frame). Fractions, so a sharper file with the same framing (or a wider one) drops in by
   changing only its path in lib/site.ts. `useful`: the file's real detail as a share of its width. Harsh, Shyamal, Hitesh and Nidhi
   are upscaled from smaller originals (head px in the original / 480); Nidhi's is the limit. */
const FACE: Record<string, { x: number; y: number; head: number; useful?: number }> = {
  "Devanshu Tayal": { x: 0.5, y: 340 / 1200, head: 0.4 },
  "Harsh Khatri": { x: 0.5, y: 340 / 1200, head: 0.4, useful: 302 / 480 },
  "Shyamal Joshi": { x: 0.5, y: 340 / 1200, head: 0.4, useful: 388 / 480 },
  "Hitesh Solanki": { x: 0.5, y: 340 / 1200, head: 0.4, useful: 305 / 480 },
  "Nidhi Thakore": { x: 0.5, y: 340 / 1200, head: 0.4, useful: 227 / 480 },
  "Maitry Patel": { x: 0.5, y: 340 / 1200, head: 0.4 },
};
/* Layout size, in cqw (per cent of the card's width): every head is HEAD wide with the eyes on the EYE line.
   The figure is drawn at this size and shown at 0.9 (rest) to 0.98 (hover), so it is only ever scaled down, never up.
   Sharpness at 2×: image width = HEAD / head × card width must stay within useful × file width / 2.
   Cards are at most 320 px (leaders) and 300 px (team, phone): Nidhi, the tightest, needs a card of 302 px or less. */
const HEAD = 38, EYE = 31;

/** A person's story, with the words in `link` (if any) as a link while Contact is visible. */
function Story({ l, links }: { l: Leader; links: boolean }) {
  const at = l.link && links ? l.story.indexOf(l.link.text) : -1;
  if (!l.link || at < 0) return <p className="tf-story">{l.story}</p>;
  return <p className="tf-story">{l.story.slice(0, at)}<Link href={l.link.href} className="tf-link">{l.link.text}</Link>{l.story.slice(at + l.link.text.length)}</p>;
}

/** The person (or Priyanka's painted monogram). `shadow`: the same shape again, drawn dark and soft on the card's back. */
function Figure({ l, shadow = false }: { l: Leader; shadow?: boolean }) {
  const f = FACE[l.name];
  if (l.photo && f) {
    const s = HEAD / f.head; // image width in cqw
    const style = { left: `${50 - f.x * s}cqw`, top: `${EYE - f.y * s}cqw`, width: `${s}cqw` };
    return (
      <Image className={shadow ? "tf-photo tf-shade" : "tf-photo"} src={l.photo} alt="" width={1200} height={900} quality={90}
        sizes="(max-width: 599px) 370px, 330px" style={style} />
    );
  }
  return <span className={shadow ? "tf-mono tf-shade" : "tf-mono"}><b>{l.initials}</b></span>;
}

/** The painted stroke behind each person: three loose bands with rough edges (filter #tf-rough). */
function Brush() {
  return (
    <svg className="tf-brush" viewBox="0 0 200 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <g filter="url(#tf-rough)" fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M18 132 C 60 96, 120 70, 188 40" strokeWidth="38" opacity=".55" />
        <path d="M6 166 C 64 128, 128 108, 196 82" strokeWidth="26" opacity=".38" />
        <path d="M40 96 C 82 70, 130 52, 176 26" strokeWidth="14" opacity=".3" />
      </g>
    </svg>
  );
}

const Crown = () => (
  <svg className="tf-crown" viewBox="0 0 40 32" aria-hidden="true" focusable="false">
    <path d="M5 25 3 9l9.5 7L20 4l7.5 12L37 9l-2 16Z" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M6 29h28" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
  </svg>
);

const Sparks = ({ className }: { className: string }) => (
  <svg className={`tf-sparks ${className}`} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
    <path d="M10 22 4 18" /><path d="M16 14 13 5" /><path d="M24 15l6-7" />
  </svg>
);

/* Pop-out card: the card's back (colour, brush stroke, the person's shadow) starts part-way down; the person stands in front
   and rises above its top edge, the lower body fading into it. Name, pill and story sit underneath, always visible. */
function Card({ l, links, i }: { l: Leader; links: boolean; i: number }) {
  const lead = l.role === "Community Leader";
  const id = `tf-n-${l.initials.toLowerCase()}`;
  return (
    <li className="tf-cell">
      <article className={`tf-card${lead ? " is-lead" : ""}${l.photo ? "" : " no-photo"}`}
        style={{ "--hue": HUE[l.scene], "--d": `-${((i * 2.3) % 7).toFixed(1)}s` } as React.CSSProperties} aria-labelledby={id} data-tf-card>
        <div className="tf-back" aria-hidden="true">
          <span className="tf-layer tf-layer-brush"><span className="tf-drift"><Brush /></span></span>
          <span className="tf-layer tf-layer-shade"><Figure l={l} shadow /></span>
        </div>
        {lead && <Crown />}
        <div className="tf-fig" aria-hidden="true">
          <span className="tf-lift"><span className="tf-breathe"><Figure l={l} /></span></span>
        </div>
        <div className="tf-copy">
          <h3 id={id} className="tf-name">{l.name}</h3>
          <p className="tf-role"><Ico name={roleIcon[l.scene]} className="tf-role-ic" />{l.role}</p>
          <Story l={l} links={links} />
        </div>
      </article>
    </li>
  );
}

/** About page team section in the style of the owner's reference picture (29 Dec 2026): heading and polaroid, the two Community Leaders in one row, the Organising Team in the next, closing banner. */
export function TeamShowcase({ people, links }: { people: readonly Leader[]; links: boolean }) {
  const lead = people.filter((p) => p.role === "Community Leader");
  const team = people.filter((p) => p.role !== "Community Leader");
  return (
    <ShowcaseMotion>
      <svg width="0" height="0" className="tf-defs" aria-hidden="true" focusable="false">
        <filter id="tf-rough" x="-10%" y="-20%" width="120%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.025 0.09" numOctaves="3" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="12" />
          <feGaussianBlur stdDeviation="1.1" />
        </filter>
        <linearGradient id="tf-ink" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" style={{ stopColor: "var(--g1)" }} />
          <stop offset="1" style={{ stopColor: "var(--g2)" }} />
        </linearGradient>
      </svg>

      <span className="tf-glow tf-glow-a" aria-hidden="true" />
      <span className="tf-glow tf-glow-b" aria-hidden="true" />

      <div className={`tf-head${POLAROID ? " has-photo" : ""}`}>
        <div className="tf-intro">
          <h2 id="tf-title" className="tf-h2">
            <span className="tf-line">The people who</span>{" "}
            <span className="tf-line">make this <span className="tf-word">community<span className="tf-ul" aria-hidden="true"><span><svg viewBox="0 0 300 24" preserveAspectRatio="none"><path d="M4 16 C 70 6, 150 4, 220 9 S 288 18, 296 8" /></svg></span></span></span></span>
          </h2>
          <p className="tf-lede">Two Community Leaders and a five-person Organising Team plan the sessions, find the speakers and keep every event running.</p>
        </div>
        {POLAROID && <Polaroid photo={POLAROID} />}
      </div>

      <ul className="tf-row tf-row-lead" aria-label="Community Leaders">
        {lead.map((l, i) => <Card key={l.name} l={l} links={links} i={i} />)}
      </ul>
      <ul className="tf-row tf-row-team" aria-label="Organising Team">
        {team.map((l, i) => <Card key={l.name} l={l} links={links} i={i + lead.length} />)}
      </ul>

      {links && (
        <div className="tf-banner">
          <span className="tf-banner-ic" aria-hidden="true"><Ico name="people" /><Sparks className="tf-sparks-banner" /></span>
          <div className="tf-banner-copy">
            <h3>Want to be part of the team?</h3>
            <p>Speak at a session, host one at your company or college, or help us run events. Tell us what you&apos;d like to do.</p>
          </div>
          <Link href="/contact" className="tf-btn">Join the team <Ico name="arrow" className="tf-btn-ic" /></Link>
        </div>
      )}

      <svg className="tf-trail" viewBox="0 0 220 120" aria-hidden="true" focusable="false">
        <path className="tf-trail-line" d="M4 116 C 60 112, 104 100, 124 76 S 146 50, 152 44" />
        <g className="tf-cloud"><path d="M164 44a10 10 0 0 1 1-20 14 14 0 0 1 27-3 10.5 10.5 0 0 1 4 23Z" /></g>
      </svg>
    </ShowcaseMotion>
  );
}
