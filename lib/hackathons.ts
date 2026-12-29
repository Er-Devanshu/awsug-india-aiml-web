/* Content for /hackathons (app/hackathons/page.tsx) and its sample preview (app/preview/hackathons/page.tsx).
   Shaped so a database can fill it later: plain strings and ISO dates, no React. `REAL` is what the live page shows
   (empty until the team plans the first hackathon); `SAMPLE(now)` is preview-only content with made-up team names
   and sample_* usernames, dated around `now`. */

/** The four parts of a hackathon day, always in this order. */
export const DAY_STEPS = ["team", "build", "show", "results"] as const;
export type DayStep = (typeof DAY_STEPS)[number];

/** What each part of the day is, in general. Times come from each hackathon's own schedule, never from here. */
export const STEP_TEXT: Record<DayStep, { title: string; text: string }> = {
  team: { title: "Form a team", text: "Teams form at the start. Each one settles on a single idea it can finish in the time." },
  build: { title: "Build", text: "Heads down against the clock. Keep it small and working rather than big and half done." },
  show: { title: "Show", text: "Each team shows what it made and how it works, on screen, in a few minutes." },
  results: { title: "Results", text: "The team shares which builds stood out and why, and every project stays listed here afterwards." },
};

export type HackathonFormat = "virtual" | "in-person";

/** When each part of the day starts. Optional: a hackathon may publish only its date at first. */
export type DaySchedule = Partial<Record<DayStep, string>>;

export type Hackathon = {
  id: string;
  title: string;
  /** The problem teams build against, in one or two sentences. */
  theme: string;
  startsAt: string;
  endsAt: string;
  format: HackathonFormat;
  /** Where, for in-person days. */
  place?: string;
  schedule: DaySchedule;
};

/** One team's project in a past hackathon. Team names and sample_* usernames only, never real names. */
export type HackathonProject = { team: string; members: string[]; built: string; stoodOut?: boolean };

export type PastHackathon = Hackathon & { projects: HackathonProject[] };

export type HackathonsContent = { next: Hackathon | null; past: PastHackathon[] };

/** The live page. Empty today, so /hackathons says the first hackathon will be announced here. */
export const REAL: HackathonsContent = { next: null, past: [] };

const DAY = 86_400_000;
const HOUR = 3_600_000;
/** 00:00 India time on the day `days` from `now`, as epoch ms. */
function istMidnight(now: number, days: number): number {
  const ist = 5.5 * HOUR;
  return Math.floor((now + ist) / DAY) * DAY - ist + days * DAY;
}
const at = (midnight: number, h: number, m = 0) => new Date(midnight + h * HOUR + m * 60_000).toISOString();

/** Preview content only. Team names are plainly made up; every person is sample_*. */
export function SAMPLE(now: number = Date.now()): HackathonsContent {
  const next = istMidnight(now, 19);
  const p1 = istMidnight(now, -41);
  const p2 = istMidnight(now, -103);
  return {
    next: {
      id: "sample-helpdesk",
      title: "A helpdesk that answers in your language",
      theme: "Build a helper that reads a question in Hindi, Gujarati or English and answers from a small set of help pages, in the same language.",
      startsAt: at(next, 10), endsAt: at(next, 18),
      format: "in-person", place: "Sample venue, your city",
      schedule: { team: at(next, 10), build: at(next, 10, 45), show: at(next, 16), results: at(next, 17, 30) },
    },
    past: [
      {
        id: "sample-field-notes",
        title: "Field notes to a weekly report",
        theme: "Turn short voice notes from site visits into a tidy weekly summary.",
        startsAt: at(p1, 11), endsAt: at(p1, 17),
        format: "virtual",
        schedule: { team: at(p1, 11), build: at(p1, 11, 30), show: at(p1, 15, 30), results: at(p1, 16, 40) },
        projects: [
          { team: "Sample team A", members: ["sample_builder_1", "sample_builder_6", "sample_builder_7"], built: "Voice notes in, a one-page summary out, with each point linked back to the note it came from.", stoodOut: true },
          { team: "Sample team B", members: ["sample_builder_8", "sample_builder_9"], built: "A notes board that groups visits by place and flags anything marked urgent." },
          { team: "Sample team C", members: ["sample_builder_2", "sample_builder_10", "sample_builder_11"], built: "A phone page that records a note and shows the transcript straight away." },
        ],
      },
      {
        id: "sample-shelf",
        title: "Find it on the shelf",
        theme: "Help a small shop answer \u201cDo you have this?\u201d from a photo of its shelves.",
        startsAt: at(p2, 10), endsAt: at(p2, 18),
        format: "in-person", place: "Sample venue, your city",
        schedule: { team: at(p2, 10), build: at(p2, 10, 30), show: at(p2, 16), results: at(p2, 17, 15) },
        projects: [
          { team: "Sample team D", members: ["sample_builder_3", "sample_builder_12"], built: "Labels found in a shelf photo, matched against a stock list and shown on a map of the shop.", stoodOut: true },
          { team: "Sample team E", members: ["sample_builder_4", "sample_builder_5", "sample_builder_13"], built: "A chat page that answers stock questions from the latest shelf photo." },
        ],
      },
    ],
  };
}

/* ---------- Pure helpers (tested in lib/hackathons.test.ts) ---------- */

/** Keeps a step index inside the day: below 0 is the first step, past the end is the last. */
export const clampStep = (i: number) => Math.min(DAY_STEPS.length - 1, Math.max(0, Math.round(Number.isFinite(i) ? i : 0)));

/** The next step index for a key on the day's stepper, or null for keys it does not use. */
export function stepForKey(key: string, i: number): number | null {
  if (key === "ArrowRight" || key === "ArrowDown") return clampStep(i + 1);
  if (key === "ArrowLeft" || key === "ArrowUp") return clampStep(i - 1);
  if (key === "Home") return 0;
  if (key === "End") return DAY_STEPS.length - 1;
  return null;
}

/** The day's steps in order, each with its general text and, when published, its start time. */
export function daySteps(schedule: DaySchedule = {}) {
  return DAY_STEPS.map((id, i) => ({ id, n: i + 1, ...STEP_TEXT[id], at: schedule[id] }));
}

/** Most recent first. Projects that stood out lead each list. */
export function pastInOrder(past: PastHackathon[]): PastHackathon[] {
  return [...past]
    .sort((a, b) => Date.parse(b.startsAt) - Date.parse(a.startsAt))
    .map((h) => ({ ...h, projects: [...h.projects].sort((a, b) => Number(!!b.stoodOut) - Number(!!a.stoodOut)) }));
}

/** "Virtual" or "In person, <place>". */
export const formatLabel = (h: Pick<Hackathon, "format" | "place">) =>
  h.format === "virtual" ? "Virtual" : `In person${h.place ? `, ${h.place}` : ""}`;

/** "Sat 16 Jan 2027", in India time. */
export const dateLabel = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).replace("Sept", "Sep");

/** "10:45 am", in India time. */
export const timeLabel = (isoDate: string) =>
  new Date(isoDate).toLocaleTimeString("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" });
