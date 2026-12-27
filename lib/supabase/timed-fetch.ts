/* fetch for the server-side Supabase clients with a time limit, so a Supabase that doesn't answer can't hold every
   signed-in page (and the proxy in front of them) open. A caller's own signal still wins. */
export const SUPABASE_TIMEOUT_MS = 8000;

export function timedFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  return fetch(input, { ...init, signal: init?.signal ?? AbortSignal.timeout(SUPABASE_TIMEOUT_MS) });
}
