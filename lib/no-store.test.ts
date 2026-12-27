import { test } from "node:test";
import assert from "node:assert/strict";
import { NO_STORE, noStore } from "./no-store.ts";

test("noStore: replaces any cache header with private, no-store", () => {
  const r = noStore(new Response("x", { headers: { "Cache-Control": "s-maxage=300" } }));
  assert.equal(r.headers.get("Cache-Control"), NO_STORE);
  assert.match(NO_STORE, /private/);
  assert.match(NO_STORE, /no-store/);
});
