import { test } from "node:test";
import assert from "node:assert/strict";
import { loginEnabled, supabaseEnv } from "./auth-config.ts";
import { safeNext } from "./safe-next.ts";
import { friendlyError, FALLBACK_ERROR } from "./auth-errors.ts";
import { parseVisible, visiblePages, TODAY_PAGES } from "./pages.ts";
import { hasFreshTotp } from "./second-step.ts";

const ON = { NEXT_PUBLIC_SUPABASE_URL: "https://abcdxyz.supabase.co", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "sb_publishable_x", NEXT_PUBLIC_LOGIN_ENABLED: "true" };

test("sign-in is on only with all three values, and the switch must be exactly true", () => {
  assert.equal(loginEnabled(ON), true);
  assert.equal(loginEnabled({ ...ON, NEXT_PUBLIC_LOGIN_ENABLED: "1" }), false);
  assert.equal(loginEnabled({ ...ON, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "" }), false);
  assert.equal(loginEnabled({}), false);
  assert.equal(supabaseEnv({ ...ON, NEXT_PUBLIC_SUPABASE_URL: "http://evil.example" }), null);
});

test("after sign-in only our own signed-in paths are followed", () => {
  assert.equal(safeNext("/leaders"), "/leaders");
  assert.equal(safeNext("/super"), "/super"); // the proxy sends a signed-out Super admin to /login?next=/super
  assert.equal(safeNext("/dashboard/profile?tab=app"), "/dashboard/profile?tab=app");
  for (const bad of ["https://evil.com", "//evil.com", "/\\evil.com", "/%2F%2Fevil.com".replace("/%2F", "%2F"), "javascript:alert(1)", "/about", "/dashboard/../x", "", null, "/dash"]) {
    assert.equal(safeNext(bad as string | null), "/dashboard", String(bad));
  }
  assert.equal(safeNext("%2F%2Fevil.com"), "/dashboard");
});

test("database error codes become friendly text", () => {
  assert.match(friendlyError({ message: "username_taken" }), /taken/);
  assert.match(friendlyError({ message: "boom", details: "last_leader" }), /at least one Community Leader/);
  assert.match(friendlyError({ code: "23514", message: "new row violates check constraint" }), /right form/);
  assert.match(friendlyError({ message: "second_step_required" }), /authenticator/);
  assert.equal(friendlyError({ message: "connection reset" }), FALLBACK_ERROR);
  assert.equal(friendlyError(null), FALLBACK_ERROR);
  assert.match(friendlyError({ message: "learning_not_found" }), /learning pick/);
  assert.match(friendlyError({ message: "boom", hint: "choice_required" }), /choose/);
});

test("page switches: Home stays on, bad answers and outages fall back to today's pages", async () => {
  assert.deepEqual(parseVisible(["about", "learning", "BAD SLUG", 3]), ["home", "about", "learning"]);
  assert.equal(parseVisible({ x: 1 }), null);
  let called = false;
  const spy = (async () => { called = true; return new Response("[]"); }) as typeof fetch;
  assert.deepEqual(await visiblePages({}, spy), [...TODAY_PAGES]);
  assert.equal(called, false, "no Supabase call when sign-in is off");
  const down = (async () => { throw new Error("offline"); }) as typeof fetch;
  assert.deepEqual(await visiblePages(ON, down), [...TODAY_PAGES]);
  const err = (async () => new Response("nope", { status: 500 })) as typeof fetch;
  assert.deepEqual(await visiblePages(ON, err), [...TODAY_PAGES]);
  const ok = (async () => new Response(JSON.stringify(["home", "about", "events"]))) as typeof fetch;
  assert.deepEqual(await visiblePages(ON, ok), ["home", "about", "events"]);
});

test("the second step counts only as a TOTP code under 12 hours old", () => {
  const now = 1_800_000_000;
  assert.equal(hasFreshTotp({ aal: "aal2", amr: [{ method: "oauth", timestamp: now - 10 }, { method: "totp", timestamp: now - 3600 }] }, now), true);
  assert.equal(hasFreshTotp({ aal: "aal2", amr: [{ method: "totp", timestamp: now - 13 * 3600 }] }, now), false);
  assert.equal(hasFreshTotp({ aal: "aal1", amr: [{ method: "totp", timestamp: now }] }, now), false);
});

test("member page slugs match site_pages and the member sidebar", async () => {
  const { MEMBER_SLUGS, PAGE_HREF } = await import("./pages.ts");
  const { MEMBER_PAGES } = await import("./content.ts");
  assert.deepEqual([...MEMBER_SLUGS], ["announcements", "learnings", "ranking", "quizzes", "challenges", "blogs"]);
  for (const p of MEMBER_PAGES) if (p.slug) { assert.ok((MEMBER_SLUGS as readonly string[]).includes(p.slug)); assert.equal(p.href, `/dashboard/${p.slug}`); }
  for (const slug of MEMBER_SLUGS) assert.equal(PAGE_HREF[slug], undefined); // never in the public menu or sitemap
});
