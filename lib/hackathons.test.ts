import { test } from "node:test";
import assert from "node:assert/strict";
import { DAY_STEPS, REAL, SAMPLE, clampStep, daySteps, formatLabel, pastInOrder, stepForKey, timeLabel } from "./hackathons.ts";

test("the day has four steps in a fixed order", () => {
  assert.deepEqual([...DAY_STEPS], ["team", "build", "show", "results"]);
  const steps = daySteps();
  assert.deepEqual(steps.map((s) => s.n), [1, 2, 3, 4]);
  assert.ok(steps.every((s) => s.at === undefined));
});

test("stepForKey moves one step with arrows, jumps with Home/End, stays inside the day", () => {
  assert.equal(stepForKey("ArrowRight", 0), 1);
  assert.equal(stepForKey("ArrowDown", 3), 3);
  assert.equal(stepForKey("ArrowLeft", 0), 0);
  assert.equal(stepForKey("Home", 2), 0);
  assert.equal(stepForKey("End", 0), 3);
  assert.equal(stepForKey("a", 1), null);
  assert.equal(clampStep(Number.NaN), 0);
  assert.equal(clampStep(9), 3);
});

test("SAMPLE: next is ahead, past is behind and newest first, times follow the day's order", () => {
  const now = Date.now();
  const s = SAMPLE(now);
  assert.ok(Date.parse(s.next!.startsAt) > now);
  assert.ok(s.past.every((h) => Date.parse(h.endsAt) < now));
  const times = DAY_STEPS.map((k) => Date.parse(s.next!.schedule[k]!));
  assert.deepEqual([...times].sort((a, b) => a - b), times);
  assert.equal(timeLabel(s.next!.schedule.team!), "10:00 am");
  const ordered = pastInOrder([...s.past].reverse());
  assert.equal(ordered[0].id, s.past[0].id);
  assert.ok(ordered.every((h) => h.projects[0].stoodOut));
  for (const h of s.past) for (const p of h.projects) assert.ok(p.members.every((m) => m.startsWith("sample_")));
});

test("formatLabel and REAL", () => {
  assert.equal(formatLabel({ format: "virtual" }), "Virtual");
  assert.equal(formatLabel({ format: "in-person", place: "Sample venue" }), "In person, Sample venue");
  assert.deepEqual(REAL, { next: null, past: [] });
});
