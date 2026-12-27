import { test } from "node:test";
import assert from "node:assert/strict";
import { FALLBACK, enabledProviders, parseProviders } from "./providers.ts";

const env = { NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "pk" };
const reply = (body: unknown, ok = true) => async () => ({ ok, json: async () => body }) as Response;

test("sign-in services: read from the settings, unknown means only GitHub and email", async () => {
  assert.deepEqual(parseProviders({ external: { google: true, linkedin_oidc: false, github: false, email: true } }), { google: true, linkedin_oidc: false, github: false, email: true });
  assert.equal(parseProviders({ external: { google: true } })?.email, false);
  assert.equal(parseProviders({}), null);
  assert.deepEqual(await enabledProviders(env, reply({ external: { google: false, linkedin_oidc: false, github: false } })), { google: false, linkedin_oidc: false, github: false, email: false });
  assert.deepEqual(await enabledProviders(env, reply({}, false)), FALLBACK);
  assert.deepEqual(await enabledProviders(env, async () => { throw new Error("down"); }), FALLBACK);
  let called = false;
  assert.deepEqual(await enabledProviders({}, async () => { called = true; return new Response(); }), FALLBACK);
  assert.equal(called, false);
});

test("sign-in services fallback: GitHub and the email link only", async () => {
  assert.deepEqual(FALLBACK, { google: false, linkedin_oidc: false, github: true, email: true });
  // A reply that isn't the settings shape also falls back.
  assert.deepEqual(await enabledProviders(env, reply({ nothing: true })), FALLBACK);
  assert.deepEqual(await enabledProviders(env, async () => ({ ok: true, json: async () => { throw new SyntaxError("bad json"); } }) as unknown as Response), FALLBACK);
});
