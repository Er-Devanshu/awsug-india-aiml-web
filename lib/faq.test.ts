/**
 * Contact FAQ: the FAQPage structured data must say exactly what people read. Answers are segment lists (text and
 * links); the page renders each segment's text, and faqSchema gets the same segments joined as plain text.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { FAQ, FAQ_GROUPS, FAQ_PLAIN, faqText } from "../components/contact/topics.ts";
import { faqSchema } from "./seo.ts";

test("schema text equals the visible question and answer text", () => {
  const schema = faqSchema(FAQ_PLAIN);
  assert.equal(schema.mainEntity.length, FAQ.length);
  FAQ.forEach((f, i) => {
    assert.equal(schema.mainEntity[i].name, f.q);
    assert.equal(schema.mainEntity[i].acceptedAnswer.text, f.a.map((s) => (typeof s === "string" ? s : s.text)).join(""));
    assert.equal(schema.mainEntity[i].acceptedAnswer.text, faqText(f.a));
  });
});

test("schema lists questions in the order the page shows them (group by group)", () => {
  const shown = FAQ_GROUPS.flatMap((g) => FAQ.filter((f) => f.group === g.id).map((f) => f.q));
  assert.deepEqual(faqSchema(FAQ_PLAIN).mainEntity.map((m) => m.name), shown);
});

test("every question belongs to a group, and every group has questions", () => {
  const ids = new Set<string>(FAQ_GROUPS.map((g) => g.id));
  for (const f of FAQ) assert.ok(ids.has(f.group), f.q);
  for (const g of FAQ_GROUPS) assert.ok(FAQ.some((f) => f.group === g.id), g.id);
});

test("answers keep to the agreed wording rules", () => {
  for (const f of FAQ) {
    const t = `${f.q} ${faqText(f.a)}`;
    assert.doesNotMatch(t, /coming soon/i, f.q);
    assert.doesNotMatch(t, /volunteer/i, f.q);
    assert.doesNotMatch(t, /'/, `straight apostrophe in: ${f.q}`);
    for (const s of f.a) if (typeof s !== "string") assert.ok(s.text.trim() && s.href, f.q);
  }
});

test("the contact address never shows as visible text (only as a mailto link)", () => {
  for (const f of FAQ) assert.ok(!faqText(f.a).includes("@"), f.q);
});
