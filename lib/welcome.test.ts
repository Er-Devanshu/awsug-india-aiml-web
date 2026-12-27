import { test } from "node:test";
import assert from "node:assert/strict";
import { checkWelcome, loginErrorText, normaliseUsername, usernameProblem } from "./welcome.ts";

const good = { fullName: "  Asha   Rao ", username: " Asha_R1 ", acceptCoc: "on", acceptPrivacy: "on" };

test("usernames: lowercase letters, numbers and underscores, 3 to 20 characters", () => {
  assert.equal(normaliseUsername("  Asha_R "), "asha_r");
  assert.equal(usernameProblem("asha_r1"), null);
  assert.equal(usernameProblem("abc"), null);
  assert.equal(usernameProblem("a".repeat(20)), null);
  assert.match(usernameProblem("")!, /choose/);
  assert.match(usernameProblem("ab")!, /at least 3/);
  assert.match(usernameProblem("a".repeat(21))!, /at most 20/);
  for (const bad of ["asha-r", "asha r", "Asha", "asha.r", "ásha", "asha!"]) assert.match(usernameProblem(bad)!, /only lowercase/);
});

test("a complete form passes, tidied up", () => {
  const r = checkWelcome(good);
  assert.deepEqual(r, { ok: true, values: { fullName: "Asha Rao", username: "asha_r1", acceptCoc: true, acceptPrivacy: true, promo: false } });
});

test("each missing answer gets its own message", () => {
  const r = checkWelcome({});
  assert.equal(r.ok, false);
  if (r.ok) return;
  assert.deepEqual(Object.keys(r.errors).sort(), ["consent", "fullName", "username"]);
  const one = checkWelcome({ ...good, acceptPrivacy: undefined });
  assert.equal(one.ok, false);
  if (!one.ok) assert.deepEqual(Object.keys(one.errors), ["consent"]);
  const long = checkWelcome({ ...good, fullName: "x".repeat(101) });
  assert.equal(!long.ok && !!long.errors.fullName, true);
  assert.equal(checkWelcome({ ...good, fullName: 42 }).ok, false);
});

test("login error codes become kind words", () => {
  assert.equal(loginErrorText(undefined), null);
  assert.match(loginErrorText("profile")!, /profile/);
  assert.match(loginErrorText("<script>")!, /didn't work/);
  assert.match(loginErrorText("cancelled")!, /cancelled/);
  assert.match(loginErrorText("link_expired")!, /expired or was already used/);
  assert.match(loginErrorText("link_other_browser")!, /same browser/);
  assert.match(loginErrorText("failed")!, /didn't work/);
  for (const code of ["cancelled", "link_expired", "link_other_browser", "failed", "profile"]) assert.doesNotMatch(loginErrorText(code)!, /!/);
});

test("news and offers: optional, never assumed, open to everyone", () => {
  const base = { fullName: "Asha Rao", username: "asha_r", acceptCoc: "on", acceptPrivacy: "on" };
  const yes = checkWelcome({ ...base, promo: "on" });
  assert.equal(yes.ok && yes.values.promo, true);
  const no = checkWelcome(base);
  assert.equal(no.ok && no.values.promo, false);
  assert.equal("isAdult" in ((no.ok && no.values) || {}), false);
});
