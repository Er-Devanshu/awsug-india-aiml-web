/* Content for /challenges (app/challenges/page.tsx) and its sample preview (app/preview/challenges/page.tsx).
   Shaped so a database can fill it later: plain strings and ISO dates, no React. `REAL` is what the live page shows
   (empty until the team sets the first challenge); `SAMPLE(now)` is preview-only content with obviously made-up
   usernames, and dates worked out from `now` so the countdown has something to count to. */

export type ChallengeLevel = "Beginner" | "Intermediate" | "Advanced";

/** One AWS AI/ML service a challenge is built on, with one plain sentence on what it does. */
export type ChallengeTopic = { service: string; does: string };

export type Challenge = {
  id: string;
  title: string;
  /** What to build, in one or two sentences. */
  build: string;
  /** Why it is worth building: where it helps in real work. */
  why: string;
  topic: ChallengeTopic;
  level: ChallengeLevel;
  opensAt: string;
  closesAt: string;
  /** What to send at the end: a link to the work, never a file. */
  send: string;
};

/** One shared build in a finished challenge's results. Usernames only, never real names. */
export type ChallengeResult = { username: string; built: string; picked?: boolean };

export type PastChallenge = Challenge & { results: ChallengeResult[] };

export type ChallengesContent = { current: Challenge | null; past: PastChallenge[] };

/** The live page. Empty today, so /challenges says the first challenge will be announced here. */
export const REAL: ChallengesContent = { current: null, past: [] };

const DAY = 86_400_000;
const iso = (t: number) => new Date(t).toISOString();
/** A whole hour, so sample dates read as a time someone would choose. */
const onHour = (t: number) => Math.floor(t / 3_600_000) * 3_600_000;

/** Preview content only. Every username is sample_*; dates sit around `now`. AWS facts are correct as of Dec 2026. */
export function SAMPLE(now: number = Date.now()): ChallengesContent {
  const base = onHour(now);
  return {
    current: {
      id: "sample-kb-answers",
      title: "Answer questions from your own documents",
      build: "A small app that takes a question and answers it from a handful of PDFs you choose, showing which document each answer came from.",
      why: "Teams lose hours hunting through policies, manuals and notes. An answer with its source is quicker to trust and easy to check.",
      topic: { service: "Amazon Bedrock Knowledge Bases", does: "Connects a foundation model to your own files in Amazon S3, so answers come from your documents and cite them." },
      level: "Beginner",
      opensAt: iso(base - 6 * DAY),
      closesAt: iso(base + 8 * DAY + 5 * 3_600_000),
      send: "A link to your work: a public code repository, a short write-up or a recorded demo.",
    },
    past: [
      {
        id: "sample-receipts",
        title: "Turn receipts into a spending table",
        build: "Read photos of shop receipts and turn them into rows of date, shop, item and amount.",
        why: "Typing receipts by hand is slow and full of mistakes.",
        topic: { service: "Amazon Textract", does: "Reads text, tables and forms from scanned documents; its expense analysis picks out totals and line items." },
        level: "Beginner",
        opensAt: iso(base - 48 * DAY), closesAt: iso(base - 34 * DAY),
        send: "A link to your work.",
        results: [
          { username: "sample_builder_1", built: "A web page that turns a receipt photo into a downloadable spreadsheet.", picked: true },
          { username: "sample_builder_2", built: "A script that sorts a month of receipts by shop and adds them up." },
          { username: "sample_builder_3", built: "A notebook comparing results on clear and crumpled receipts." },
        ],
      },
      {
        id: "sample-sort-mail",
        title: "Sort support emails by topic",
        build: "Train a model that reads a support email and puts it in one of five topics, so it reaches the right person first.",
        why: "A shared inbox gets slow when every message waits for someone to read and forward it.",
        topic: { service: "Amazon Comprehend", does: "Finds topics, key phrases and sentiment in text, and can learn your own categories from labelled examples." },
        level: "Intermediate",
        opensAt: iso(base - 90 * DAY), closesAt: iso(base - 69 * DAY),
        send: "A link to your work.",
        results: [
          { username: "sample_builder_4", built: "A custom classifier with a short write-up on which topics it mixed up and why.", picked: true },
          { username: "sample_builder_5", built: "A small dashboard showing a day of sample emails sorted into topics." },
        ],
      },
    ],
  };
}

/* ---------- Pure helpers (tested in lib/challenges.test.ts) ---------- */

export type CountdownParts = { days: number; hours: number; minutes: number; seconds: number; done: boolean };

/** Whole days, hours, minutes and seconds from `now` until `until`. Never negative; `done` once it has passed. */
export function countdownParts(until: string | number, now: number): CountdownParts {
  const end = typeof until === "number" ? until : Date.parse(until);
  const s = Math.max(0, Math.floor((end - now) / 1000));
  return { days: Math.floor(s / 86_400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60, done: s === 0 };
}

const unit = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/** The countdown as one sentence for screen readers, to the minute: "8 days 5 hours 12 minutes left". */
export function countdownSentence(p: CountdownParts): string {
  if (p.done) return "This challenge has closed";
  const said = [p.days && unit(p.days, "day"), p.hours && unit(p.hours, "hour"), p.minutes && unit(p.minutes, "minute")].filter(Boolean).join(" ");
  return `${said || "Less than a minute"} left`;
}

/** Open between its start and its close; "upcoming" before, "closed" after. */
export function challengeState(c: Pick<Challenge, "opensAt" | "closesAt">, now: number): "upcoming" | "open" | "closed" {
  if (now < Date.parse(c.opensAt)) return "upcoming";
  return now < Date.parse(c.closesAt) ? "open" : "closed";
}

/** Which day of the challenge `now` falls on ("Day 3 of 14") and how far through it is, from 0 to 1. */
export function challengeDay(c: Pick<Challenge, "opensAt" | "closesAt">, now: number): { day: number; total: number; fraction: number } {
  const open = Date.parse(c.opensAt), close = Date.parse(c.closesAt);
  const total = Math.max(1, Math.ceil((close - open) / DAY));
  const fraction = Math.min(1, Math.max(0, (now - open) / Math.max(1, close - open)));
  return { day: Math.min(total, Math.max(1, Math.floor((now - open) / DAY) + 1)), total, fraction };
}

/** Past challenges, the most recently closed first. Picked builds lead each result list. */
export function pastInOrder(past: PastChallenge[]): PastChallenge[] {
  return [...past]
    .sort((a, b) => Date.parse(b.closesAt) - Date.parse(a.closesAt))
    .map((c) => ({ ...c, results: [...c.results].sort((a, b) => Number(!!b.picked) - Number(!!a.picked)) }));
}

/** "28 Dec 2026", in India time, for dates on the page. */
export const dayLabel = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).replace("Sept", "Sep");

/** "Tue 5 Jan, 7:00 pm", in India time. */
export const dayTimeLabel = (isoDate: string) =>
  new Date(isoDate).toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).replace("Sept", "Sep");
