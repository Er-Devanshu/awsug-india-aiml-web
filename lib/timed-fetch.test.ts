import { test } from "node:test";
import assert from "node:assert/strict";
import { timedFetch } from "./supabase/timed-fetch.ts";

test("server Supabase calls get a time limit; a caller's own signal is kept", async () => {
  const real = globalThis.fetch;
  const seen: (AbortSignal | null | undefined)[] = [];
  globalThis.fetch = (async (_u: RequestInfo | URL, init?: RequestInit) => { seen.push(init?.signal); return new Response("ok"); }) as typeof fetch;
  try {
    await timedFetch("https://abc.supabase.co/auth/v1/user", { headers: { a: "b" } });
    assert.ok(seen[0] instanceof AbortSignal, "a timeout signal is added");
    const own = new AbortController().signal;
    await timedFetch("https://abc.supabase.co/rest/v1/x", { signal: own });
    assert.equal(seen[1], own);
  } finally {
    globalThis.fetch = real;
  }
});
