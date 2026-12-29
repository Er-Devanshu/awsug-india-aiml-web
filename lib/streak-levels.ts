/* Streak levels: the one setting behind "Reach a streak level" and the "Upcoming Swag & Streak Levels" part of
   /rewards. The owner hasn't confirmed the real unit or levels yet, so REAL_LEVELS is null: the live page hides that
   part and the swag steps say "Keep your streak going" instead. The preview uses SAMPLE_LEVELS (7, 14, 30, 60 and 90
   days, as in the owner's pictures). Pure, tested in lib/streak-levels.test.ts. Images are names under
   public/images/results/ (item-*.webp). */

export type StreakUnit = "week" | "fortnight" | "day";
export type StreakLevel = { count: number; item: string; image: string };
export type StreakLevels = { unit: StreakUnit; unitWords: { one: string; many: string }; levels: StreakLevel[] };

/** The real setting: null until the owner confirms it. */
export const REAL_LEVELS: StreakLevels | null = null;

/** For /preview/rewards only: an illustration of how levels could look, not a promise. */
export const SAMPLE_LEVELS: StreakLevels = {
  unit: "day",
  unitWords: { one: "day", many: "days" },
  levels: [
    { count: 7, item: "Sticker Pack", image: "item-stickers" },
    { count: 14, item: "Branded Mug", image: "item-mug" },
    { count: 30, item: "Notebook", image: "item-notebook" },
    { count: 60, item: "T-Shirt", image: "item-tshirt" },
    { count: 90, item: "Hoodie", image: "item-hoodie" },
  ],
};

/** Usable levels only: positive whole counts, each count once, a name and an image, smallest first. Null if none. */
export function cleanLevels(s: StreakLevels | null): StreakLevels | null {
  if (!s) return null;
  const seen = new Set<number>();
  const levels = s.levels
    .filter((l) => Number.isInteger(l.count) && l.count > 0 && l.item.trim() !== "" && /^[a-z0-9-]+$/.test(l.image) && !seen.has(l.count) && (seen.add(l.count), true))
    .sort((a, b) => a.count - b.count);
  return levels.length ? { ...s, levels } : null;
}

/** "7-day streak". */
export const levelLabel = (s: StreakLevels, l: StreakLevel) => `${l.count}-${s.unitWords.one} streak`;

/** "7 days in a row", for screen readers. */
export const levelSpoken = (s: StreakLevels, l: StreakLevel) => `${l.count} ${l.count === 1 ? s.unitWords.one : s.unitWords.many} in a row`;

/** The four swag steps on /rewards: with levels, "Reach a streak level"; without, the plain fallback. */
export function swagSteps(s: StreakLevels | null): string[] {
  return s
    ? ["Take part regularly", "Reach a streak level", "Get the swag for that level", "The team emails you to send it"]
    : ["Take part regularly", "Keep your streak going", "The team picks people who keep taking part", "The team emails you to send it"];
}
