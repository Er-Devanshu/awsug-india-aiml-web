/* Which pages are switched on. Only the Super admin switches pages, in /super; the list is read from
   Supabase's visible_pages() without cookies, cached under the "site-pages" tag for 5 minutes, so public
   pages stay static. With sign-in off, Supabase not configured or unreachable, today's pages are all on. */
import { loginEnabled, supabaseEnv } from "./auth-config.ts";

export const SITE_PAGES_TAG = "site-pages";
export const TODAY_PAGES = ["home", "about", "events", "contact", "code-of-conduct"] as const;

/** Public pages only (used by the header menu and the sitemap). Member pages are never listed here. */
export const PAGE_HREF: Record<string, string> = {
  home: "/", about: "/about", events: "/events", contact: "/contact", "code-of-conduct": "/code-of-conduct",
  privacy: "/privacy", // footer link and sitemap only when switched on; the header menu lists site.nav, which has no /privacy
};

/** Page-switch slugs of the signed-in member pages, exactly as in site_pages. Each lives at /dashboard/<slug>. */
export const MEMBER_SLUGS = ["announcements", "learnings", "ranking", "quizzes", "challenges", "blogs"] as const;

/** The streak and results blocks on the member dashboard follow the Results page switch: visible_pages() lists
    "results" only while it is on. (Was "streaks" before 28 Dec 2026.) */
export const STREAKS_SLUG = "results";
export const streaksShown = (visible: readonly string[]) => visible.includes(STREAKS_SLUG);

/** Keeps only well-formed slugs; Home can never be switched off. Anything unexpected → null (use the fallback). */
export function parseVisible(json: unknown): string[] | null {
  if (!Array.isArray(json)) return null;
  const slugs = json.filter((s): s is string => typeof s === "string" && /^[a-z][a-z-]{1,29}$/.test(s));
  return Array.from(new Set(["home", ...slugs]));
}

export async function visiblePages(env: Record<string, string | undefined> = process.env, fetcher: typeof fetch = fetch): Promise<string[]> {
  const cfg = supabaseEnv(env);
  if (!loginEnabled(env) || !cfg) return [...TODAY_PAGES];
  try {
    const res = await fetcher(`${cfg.url}/rest/v1/rpc/visible_pages`, {
      method: "POST",
      headers: { apikey: cfg.key, "Content-Type": "application/json" },
      body: "{}",
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 300, tags: [SITE_PAGES_TAG] },
    } as RequestInit);
    if (!res.ok) return [...TODAY_PAGES];
    return parseVisible(await res.json()) ?? [...TODAY_PAGES];
  } catch {
    return [...TODAY_PAGES];
  }
}

export const isVisible = async (slug: string) => (await visiblePages()).includes(slug);
