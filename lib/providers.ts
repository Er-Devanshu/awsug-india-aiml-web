/* Which sign-in services are switched on in Supabase, read from the project's public settings
   (GET /auth/v1/settings with the publishable key). Cached for 60 seconds. If the settings can't be read,
   every button stays available, as before. */
import { supabaseEnv } from "./auth-config.ts";

export type Provider = "google" | "linkedin_oidc" | "github";
/** The three sign-in services plus "email" (a one-time sign-in link, no password). */
export type ProviderState = Record<Provider | "email", boolean>;
export const ALL_ON: ProviderState = { google: true, linkedin_oidc: true, github: true, email: true };

/** Reads the `external` block of the settings reply. Anything unexpected counts as "unknown" (null). */
export function parseProviders(body: unknown): ProviderState | null {
  const ext = (body as { external?: Record<string, unknown> } | null)?.external;
  if (!ext || typeof ext !== "object") return null;
  const on = (k: Provider | "email") => ext[k] === true;
  return { google: on("google"), linkedin_oidc: on("linkedin_oidc"), github: on("github"), email: on("email") };
}

type Fetcher = (url: string, init: RequestInit & { next?: { revalidate: number } }) => Promise<Response>;

export async function enabledProviders(env: Record<string, string | undefined> = process.env, fetcher: Fetcher = fetch): Promise<ProviderState> {
  const cfg = supabaseEnv(env);
  if (!cfg) return ALL_ON;
  try {
    const res = await fetcher(`${cfg.url}/auth/v1/settings`, {
      headers: { apikey: cfg.key },
      signal: AbortSignal.timeout(3000),
      next: { revalidate: 60 },
    });
    if (!res.ok) return ALL_ON;
    return parseProviders(await res.json()) ?? ALL_ON;
  } catch {
    return ALL_ON;
  }
}
