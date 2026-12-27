import { test } from "node:test";
import assert from "node:assert/strict";
import { completeness, deleteConfirmed, deleteWord, firstName, normaliseLinkedIn, safeLink, TOPICS, validateDetails } from "./profile.ts";

const base = { full_name: "  Asha   Rao ", username: "Asha_r", city: "", occupation: "", aws_experience: "", topics: [], linkedin_url: "" };

test("details: trims, lowercases the username and turns empty fields into null", () => {
  const r = validateDetails(base);
  assert.ok(r.ok);
  assert.deepEqual(r.value, { full_name: "Asha Rao", username: "asha_r", city: null, occupation: null, aws_experience: null, topics: [], linkedin_url: null });
});

test("details: each field explains what is wrong", () => {
  const r = validateDetails({ full_name: " ", username: "ab", city: "x".repeat(61), occupation: "pilot", aws_experience: "guru", topics: ["Cooking"], linkedin_url: "https://example.com/me" });
  assert.ok(!r.ok);
  assert.deepEqual(Object.keys(r.errors).sort(), ["aws_experience", "city", "full_name", "linkedin_url", "occupation", "topics", "username"]);
  assert.ok(!validateDetails({ ...base, username: "has space" }).ok);
  assert.ok(!validateDetails({ ...base, username: "a".repeat(21) }).ok);
});

test("details: up to ten topics from the list, kept in list order", () => {
  const ok = validateDetails({ ...base, topics: ["Career", "Agents"] });
  assert.ok(ok.ok && ok.value.topics.join() === "Agents,Career");
  const tooMany = validateDetails({ ...base, topics: TOPICS.slice(0, 11) });
  assert.ok(!tooMany.ok && /up to 10/.test(tooMany.errors.topics!));
});

test("LinkedIn: only profile links, written the one way the database accepts", () => {
  assert.equal(normaliseLinkedIn("https://www.linkedin.com/in/asha-rao/"), "https://www.linkedin.com/in/asha-rao");
  assert.equal(normaliseLinkedIn("linkedin.com/in/asha-rao?trk=x"), "https://www.linkedin.com/in/asha-rao");
  assert.equal(normaliseLinkedIn("https://www.linkedin.com/company/aws"), null);
  assert.equal(normaliseLinkedIn("https://evil.com/linkedin.com/in/x"), null);
  assert.equal(normaliseLinkedIn("javascript:alert(1)"), null);
});

test("completeness counts six optional details", () => {
  assert.deepEqual(completeness({ city: null, occupation: null, aws_experience: null, topics: null, linkedin_url: null, avatar_url: null }), { filled: 0, total: 6 });
  assert.deepEqual(completeness({ city: "Pune", occupation: "student", aws_experience: null, topics: ["Agents"], linkedin_url: null, avatar_url: "https://x/y.png" }), { filled: 4, total: 6 });
});

test("first name, delete confirmation and safe links", () => {
  assert.equal(firstName("  Asha Rao "), "Asha");
  assert.equal(firstName(""), "there");
  assert.equal(deleteWord(null), "delete");
  assert.ok(deleteConfirmed(" Asha_R ", "asha_r"));
  assert.ok(!deleteConfirmed("asha", "asha_r"));
  assert.ok(deleteConfirmed("DELETE", null));
  assert.equal(safeLink("/dashboard/profile"), "/dashboard/profile");
  assert.equal(safeLink("//evil.com"), null);
  assert.equal(safeLink("javascript:alert(1)"), null);
  assert.equal(safeLink("http://x.com"), null);
  assert.equal(safeLink("https://builder.aws.com/"), "https://builder.aws.com/");
});
