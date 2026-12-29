import type { StreakRanking } from "@/lib/streaks";
import type { PublishedResult } from "@/lib/results";
import type { ArtMap } from "@/lib/results-art";
import { levelLabel, levelSpoken, swagSteps, type StreakLevels } from "@/lib/streak-levels";
import { Art } from "./Art";
import { RewardsMotion } from "./RewardsMotion";
import { TopStreaks } from "./TopStreaks";
import { Winners } from "./Winners";

/**
 * /rewards and /preview/rewards: the Rewards Hub (database page slug "results"). One h1, "Results, Streaks &
 * Rewards". In order:
 * 1. Hero: title, one line, two buttons, three points; the trophy scene on the right.
 * 2. Top 20 Streaks (TopStreaks) beside How Streaks Work (four rows and the calendar).
 * 3. This Period's Winners (Winners): one card per kind with a published result; hidden when nothing is published.
 * 4. How Swag Works (id="swag"): four steps; "Reach a streak level" only when levels are set.
 * 5. Upcoming Swag & Streak Levels: only when lib/streak-levels.ts has levels (the preview's sample; hidden live).
 * Object pictures come from public/images/results/ (Art, lib/results-art.ts). Motion: RewardsMotion.
 * Styles: app/styles/streaks.css (root .rw). Light follows the owner's "Rewards Hub" picture, dark his dashboard one.
 */

const IC = {
  plan: <><rect x="5" y="7" width="22" height="20" rx="4" /><path d="M5 13h22M11 4v6M21 4v6" /><path d="M11 20l3 3 7-7" /></>,
  bars: <><path d="M6 26h20" /><rect x="8" y="17" width="4" height="9" rx="1" /><rect x="14" y="12" width="4" height="14" rx="1" /><rect x="20" y="7" width="4" height="19" rx="1" /></>,
  again: <><path d="M25 12a10 10 0 0 0-17-3l-2 2" /><path d="M5 6v5h5" /><path d="M7 20a10 10 0 0 0 17 3l2-2" /><path d="M27 26v-5h-5" /></>,
  gift: <><rect x="5" y="13" width="22" height="14" rx="2" /><path d="M4 9h24v4H4zM16 9v18" /><path d="M16 9c-2-4-7-5-7-2s4 2 7 2c3 0 7 1 7-2s-5-2-7 2z" /></>,
  star: <path d="M16 4l3.6 7.4 8.1 1.2-5.9 5.7 1.4 8.1L16 22.6 8.8 26.4l1.4-8.1-5.9-5.7 8.1-1.2z" />,
  mail: <><rect x="4" y="8" width="24" height="17" rx="3" /><path d="M5 10l11 8 11-8" /></>,
  flame: <path d="M16 4c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 1.5-5 3-6.5 0 2.5 1 4 2.5 4.5C14 11 15 7 16 4z" />,
  bolt: <path d="M18 3L7 18h8l-2 11 12-16h-8z" />,
  trophy: <><path d="M10 5h12v6a6 6 0 0 1-12 0z" /><path d="M10 7H6c0 4 2 6 4 6M22 7h4c0 4-2 6-4 6M16 17v5M11 27h10M12 22h8" /></>,
};
const Icon = ({ k, className = "" }: { k: keyof typeof IC; className?: string }) => (
  <svg className={`rw-ic ${className}`} viewBox="0 0 32 32" aria-hidden="true" focusable="false">{IC[k]}</svg>
);

const HOW: { k: keyof typeof IC; h: string; t: string }[] = [
  { k: "plan", h: "Be consistent", t: "Take a quiz, take part in a challenge, write a blog or read one, every fortnight." },
  { k: "bars", h: "Build your streak", t: "Every fortnight in a row adds one to your streak." },
  { k: "again", h: "Don't break it", t: "Missing a period ends your streak. Your best streak stays." },
  { k: "gift", h: "Get rewarded", t: "People who keep taking part can be picked for swag." },
];
const STEP_IC: (keyof typeof IC)[] = ["plan", "star", "gift", "mail"];

/** Five gold pieces drifting down in the hero. Decorative. */
const Pieces = () => (
  <span className="rw-pieces" aria-hidden="true">{[0, 1, 2, 3, 4, 5, 6].map((i) => <i key={i} style={{ ["--i" as string]: i }} />)}</span>
);

export function RewardsView({ ranking, results, levels, art }: { ranking: StreakRanking | null; results: PublishedResult[] | null; levels: StreakLevels | null; art: ArtMap }) {
  const hasResults = !!results && results.length > 0;
  const steps = swagSteps(levels);
  return (
    <RewardsMotion>
      <div className="rw-glow" aria-hidden="true" data-loop=""><i /><i /><i /></div>

      {/* 1. Hero */}
      <header className="rw-hero wrap">
        <div className="rw-hero-text">
          <h1 className="rw-h1">Results, Streaks &amp; <span className="rw-gold">Rewards</span></h1>
          <p className="rw-lede">See the longest streaks, the latest winners and how swag works, all in one place.</p>
          <div className="rw-actions">
            <a className="rw-btn rw-btn--main" href={hasResults ? "#winners" : "#top-streaks"}>
              Explore results
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M4 9l4 4 4-4" /></svg>
            </a>
            <a className="rw-btn" href="#how-streaks">How it works</a>
          </div>
          <ul className="rw-points">
            <li><Icon k="flame" className="rw-ic--flame" />Build streaks</li>
            <li><Icon k="trophy" className="rw-ic--gold" />Take on challenges</li>
            <li><Icon k="gift" className="rw-ic--gift" />Get swag</li>
          </ul>
        </div>
        <div className="rw-hero-art" data-loop="">
          <span className="rw-disc rw-disc--1" aria-hidden="true" /><span className="rw-disc rw-disc--2" aria-hidden="true" />
          <Art name="hero-scene" art={art} className="rw-scene" eager />
          <Pieces />
        </div>
      </header>

      {/* 2. Top 20 Streaks and How Streaks Work */}
      <section className="rw-sec wrap rw-duo" aria-label="Streaks">
        {ranking && (
          <div id="top-streaks" className="rw-panel rw-panel--deep" data-tilt="">
            <div className="rw-tabrow">
              <h2 className="rw-tab"><Art name="flame" art={art} className="rw-tab-art rw-breathe" />Top 20 Streaks</h2>
              <p className="rw-badge">Fortnights in a row</p>
            </div>
            <TopStreaks ranking={ranking} art={art} />
          </div>
        )}
        <div id="how-streaks" className="rw-panel rw-panel--soft" data-tilt="" data-arrive="">
          <h2 className="rw-tab rw-tab--soft"><Icon k="bolt" className="rw-ic--bolt" />How Streaks Work</h2>
          <div className="rw-how">
            <ul className="rw-how-list">
              {HOW.map((h) => (
                <li key={h.h}><span className="rw-orb"><Icon k={h.k} /></span><span><strong>{h.h}</strong><span>{h.t}</span></span></li>
              ))}
            </ul>
            <Art name="calendar" art={art} className="rw-cal" />
          </div>
        </div>
      </section>

      {/* 3. This Period's Winners */}
      {hasResults && (
        <section id="winners" className="rw-sec wrap" aria-labelledby="rw-win-h">
          <div className="rw-sec-head" data-arrive="">
            <Art name="laurel-l" art={art} className="rw-laurel" />
            <h2 id="rw-win-h" className="rw-h2"><Art name="trophy" art={art} className="rw-h2-art" />This Period&apos;s Winners</h2>
            <Art name="laurel-r" art={art} className="rw-laurel" />
          </div>
          <p className="rw-sec-lede">The latest published results for quizzes, challenges and swag.</p>
          <Winners results={results!} art={art} />
        </section>
      )}

      {/* 4. How Swag Works */}
      <section id="swag" className="rw-sec wrap" aria-labelledby="rw-swag-h">
        <div className="rw-band" data-arrive="">
          <div className="rw-band-head">
            <h2 id="rw-swag-h" className="rw-band-h"><Art name="gift" art={art} className="rw-band-art" />How Swag Works</h2>
            <p>From taking part to a parcel from the team.</p>
          </div>
          <ol className="rw-steps">
            {steps.map((s, i) => (
              <li key={s}><span className="rw-orb rw-orb--lg"><Icon k={STEP_IC[i]} /></span><span>{s}</span></li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Upcoming Swag & Streak Levels */}
      {levels && (
        <section id="levels" className="rw-sec wrap rw-levels" aria-labelledby="rw-lv-h">
          <div className="rw-lv-head" data-arrive="">
            <h2 id="rw-lv-h" className="rw-h2 rw-h2--left">Upcoming Swag &amp; <span className="rw-gold">Streak Levels</span></h2>
            <p>Keep your streak going and each level has its own swag.</p>
          </div>
          <div className="rw-lv" data-loop="">
            <span className="rw-lv-line" aria-hidden="true"><b /></span>
            <ol className="rw-lv-cards">
              {levels.levels.map((l, i) => (
                <li key={l.count} className={`rw-lv-card rw-lv-card--${i % 5}`} data-tilt="" data-arrive="" style={{ ["--d" as string]: i }}>
                  <span className="rw-lv-dot" aria-hidden="true"><Icon k="star" /></span>
                  <span className="rw-lv-tab"><span aria-hidden="true">{levelLabel(levels, l)}</span><span className="sr-only">{levelSpoken(levels, l)}: </span></span>
                  <Art name={l.image} art={art} className="rw-lv-art" />
                  <span className="rw-lv-item">{l.item}</span>
                </li>
              ))}
            </ol>
          </div>
          <p className="rw-foot"><svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" /><path d="M8 7v4M8 4.6v.1" /></svg>Subject to availability and programme updates.</p>
        </section>
      )}

      <div className="rw-hills" aria-hidden="true">
        <svg viewBox="0 0 1440 160" preserveAspectRatio="none"><path className="h1" d="M0 110C180 60 360 60 520 96C700 136 860 70 1040 72C1200 74 1320 110 1440 96V160H0Z" /><path className="h2" d="M0 132C220 100 420 112 640 128C860 144 1080 104 1440 120V160H0Z" /></svg>
      </div>
    </RewardsMotion>
  );
}
