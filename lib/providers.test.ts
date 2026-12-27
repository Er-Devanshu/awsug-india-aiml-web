import { test } from "node:test";
import assert from "node:assert/strict";
import { ALL_ON, enabledProviders, parseProviders } from "./providers.ts";

const env = { NEXT_PUBLIC_SUPABASE_URL: "https://abc.supabase.co", NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "pk" };
const reply = (body: unknown, ok = true) => async () => ({ ok, json: async () => body }) as Response;

test("sign-in services: read from the settings, unknown means all buttons stay on", async () => {
  assert.deepEqual(parseProviders({ external: { google: true, linkedin_oidc: false, github: false, email: true } }), { google: true, linkedin_oidc: false, github: false, email: true });
  assert.equal(parseProviders({ external: { google: true } })?.email, false);
  assert.equal(parseProviders({}), null);
  assert.deepEqual(await enabledProviders(env, reply({ external: { google: false, linkedin_oidc: false, github: false } })), { google: false, linkedin_oidc: false, github: false, email: false });
  assert.deepEqual(await enabledProviders(env, reply({}, false)), ALL_ON);
  assert.deepEqual(await enabledProviders(env, async () => { throw new Error("down"); }), ALL_ON);
  let called = false;
  assert.deepEqual(await enabledProviders({}, async () => { called = true; return new Response(); }), ALL_ON);
  assert.equal(called, false);
});
