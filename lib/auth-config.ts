/* Member sign-in (phase 2) is off unless all three public variables are set. When it is off the site behaves exactly
   as before: no Log in button, /login, /welcome, /dashboard, /admin and /leaders are "page not found", and nothing
   talks to Supabase. Plain module (no server-only imports) so pages, the proxy and tests can all use it. */
type Env = Record<string, string | undefined>;

export function supabaseEnv(env: Env = process.env): { url: string; key: string } | null {
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url || !key || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url.replace(/\/$/, ""))) return null;
  return { url: url.replace(/\/$/, ""), key };
}

export const loginEnabled = (env: Env = process.env) => env.NEXT_PUBLIC_LOGIN_ENABLED === "true" && supabaseEnv(env) !== null;

/* NEXT_PUBLIC_ values are inlined at build time, so read them by name here (not through a dynamic object)
   for the browser bundle. */
export const publicEnv = (): Env => ({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_LOGIN_ENABLED: process.env.NEXT_PUBLIC_LOGIN_ENABLED,
});
