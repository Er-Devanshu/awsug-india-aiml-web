import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanLevels, levelLabel, levelSpoken, REAL_LEVELS, SAMPLE_LEVELS, swagSteps } from "./streak-levels.ts";

test("the real setting is empty until the owner confirms it", () => {
  assert.equal(REAL_LEVELS, null);
  assert.equal(cleanLevels(REAL_LEVELS), null);
});

test("sample: 7, 14, 30, 60, 90 days in the picture's order", () => {
  const s = cleanLevels(SAMPLE_LEVELS)!;
  assert.equal(s.unit, "day");
  assert.deepEqual(s.levels.map((l) => l.count), [7, 14, 30, 60, 90]);
  assert.deepEqual(s.levels.map((l) => l.item), ["Sticker Pack", "Branded Mug", "Notebook", "T-Shirt", "Hoodie"]);
});

test("bad levels are dropped, duplicates kept once, sorted", () => {
  const s = cleanLevels({ unit: "week", unitWords: { one: "week", many: "weeks" }, levels: [
    { count: 8, item: "Mug", image: "item-mug" }, { count: 0, item: "x", image: "a" }, { count: 2, item: "Stickers", image: "item-stickers" },
    { count: 2, item: "Again", image: "item-x" }, { count: 2.5, item: "Half", image: "b" }, { count: 9, item: " ", image: "c" }, { count: 5, item: "Bad", image: "../x" },
  ] })!;
  assert.deepEqual(s.levels.map((l) => l.count), [2, 8]);
  assert.equal(cleanLevels({ ...SAMPLE_LEVELS, levels: [] }), null);
});

test("labels and the swag steps", () => {
  assert.equal(levelLabel(SAMPLE_LEVELS, SAMPLE_LEVELS.levels[0]), "7-day streak");
  assert.equal(levelSpoken(SAMPLE_LEVELS, SAMPLE_LEVELS.levels[0]), "7 days in a row");
  assert.equal(levelSpoken({ ...SAMPLE_LEVELS, unitWords: { one: "week", many: "weeks" } }, { count: 1, item: "x", image: "x" }), "1 week in a row");
  assert.equal(swagSteps(null)[1], "Keep your streak going");
  assert.equal(swagSteps(SAMPLE_LEVELS)[1], "Reach a streak level");
  for (const s of [...swagSteps(null), ...swagSteps(SAMPLE_LEVELS)]) assert.doesNotMatch(s, /unlock|exclusive|!/i);
});
