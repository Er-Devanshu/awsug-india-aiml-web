import { test } from "node:test";
import assert from "node:assert/strict";
import { CHAPTERS, QUALITIES, SCENE_H, SCENE_W } from "./story.ts";

test("the nine names are Meetup's, each once, in a chapter", () => {
  assert.deepEqual(QUALITIES.map((q) => q.name).sort(), [
    "Engaging", "Good setting", "I felt safe", "Inclusive attendees", "Made an impact", "Met new people", "Punctual start", "Was as described", "Welcoming host",
  ]);
});

test("chapters run from arrival to goodbye, each with one thing to do", () => {
  assert.deepEqual(CHAPTERS.map((c) => c.id), ["arrive", "checkin", "session", "questions", "networking", "food", "photo", "goodbye"]);
  for (const c of CHAPTERS) assert.ok(c.act.label && c.act.done && c.line.length > 10, c.id);
});

test("everything sits inside the drawing; phone crops are 4:5", () => {
  for (const c of CHAPTERS) {
    const pts = [c.act.at, ...c.likes.map((q) => q.at)];
    for (const [x, y] of pts) assert.ok(x > 0 && x < SCENE_W && y > 0 && y < SCENE_H, c.id);
    const [x, y, w, h] = c.crop;
    assert.ok(x >= 0 && y >= 0 && x + w <= SCENE_W && y + h <= SCENE_H, c.id);
    assert.ok(Math.abs(w / h - 0.8) < 0.01, c.id);
  }
});

test("no counts travel with the qualities", () => {
  for (const q of QUALITIES) assert.deepEqual(Object.keys(q).sort(), ["chapter", "name"]);
});
