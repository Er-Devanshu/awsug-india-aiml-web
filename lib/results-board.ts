/* Reads the published results for /results on the server: supabase.rpc("published_results"), parsed by
   parsePublishedResults (lib/results.ts, tested there). Same pattern as lib/streak-board.ts: the session-aware
   client first (so the database can mark the visitor's own placings, is_me), then once more as anon.
   While public.published_results() doesn't exist yet, or on any failure, or with sign-in off → null, and the page
   shows no results section at all.

   public.published_results() (SQL, security definer, granted to anon and authenticated) must:
   - return only results an admin has published (published flag set), newest published first;
   - give each result id, kind, kind_label, kind_plural, title, held_on, published_on, taking_part and placings
     (place, username, is_me), at most 10 placings;
   - give the username only for members who show it on rankings (profiles.show_on_ranking), else null ("A member");
   - never include team accounts (admin, super admin, community leader), in placings or in taking_part.
   The full list for the database owner: docs/progress/results.md. */
import { createClient } from "./supabase/server";
import { loginEnabled, supabaseEnv } from "./auth-config";
import { parsePublishedResults, type PublishedResult } from "./results";

const TIMEOUT = 4000;

async function asAnon(): Promise<unknown> {
  const cfg = supabaseEnv();
  if (!cfg) return null;
  const res = await fetch(`${cfg.url}/rest/v1/rpc/published_results`, {
    method: "POST",
    headers: { apikey: cfg.key, "Content-Type": "application/json" },
    body: "{}",
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT),
  });
  return res.ok ? res.json() : null;
}

export async function loadPublishedResults(): Promise<PublishedResult[] | null> {
  if (!loginEnabled()) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("published_results").abortSignal(AbortSignal.timeout(TIMEOUT));
    if (!error) return parsePublishedResults(data);
  } catch {
    /* fall through to anon */
  }
  try {
    return parsePublishedResults(await asAnon());
  } catch {
    return null;
  }
}
