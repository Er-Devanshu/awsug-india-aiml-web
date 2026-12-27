/* Server wrapper for the member area layouts (/dashboard, /admin, /leaders). Light and never throwing: the pages
   do the real checks (requireViewer) and redirects. Draws the shell only for a signed-in, onboarded member, and
   never on /dashboard/preview (the proxy sets x-pathname; the preview draws its own ShellFrame with sample data).
   Sign-in off → children only, and Supabase is never called. */
import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { loginEnabled } from "@/lib/auth-config";
import { memberNav } from "@/lib/content";
import { isRole, type Role } from "@/lib/leaders";
import { loadSections, openSlugs } from "@/lib/sections";
import { createClient } from "@/lib/supabase/server";
import { ShellFrame } from "./ShellFrame";
import { onPreviewPath, type ShellUser } from "./nav";

export { ShellFrame } from "./ShellFrame";
export type { ShellFrameProps } from "./ShellFrame";

type ProfileBits = { full_name: string | null; username: string | null; avatar_url: string | null; onboarded_at: string | null };

/** The member's overall level from my_dashboard, or null if it is slow, fails or looks odd (then no badge). */
function levelOf(raw: unknown): number | null {
  const overall = raw && typeof raw === "object" ? (raw as Record<string, unknown>).overall : null;
  const lv = overall && typeof overall === "object" ? (overall as Record<string, unknown>).level : null;
  return typeof lv === "number" && Number.isFinite(lv) && lv >= 1 ? Math.floor(lv) : null;
}

export async function MemberShell({ children }: { children: React.ReactNode }) {
  if (!loginEnabled()) return <>{children}</>;
  try {
    if (onPreviewPath((await headers()).get("x-pathname") ?? "")) return <>{children}</>;

    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const sub = data?.claims?.sub;
    if (!sub) return <>{children}</>;

    const [profileRes, roleRes, sections, latest, dash] = await Promise.all([
      supabase.from("profiles").select("full_name, username, avatar_url, onboarded_at").eq("id", sub).maybeSingle<ProfileBits>(),
      supabase.from("user_roles").select("role").eq("user_id", sub).maybeSingle<{ role: Role }>(),
      loadSections(supabase),
      supabase.from("announcements").select("published_at").eq("is_published", true).not("published_at", "is", null)
        .order("published_at", { ascending: false }).limit(1).maybeSingle<{ published_at: string | null }>()
        .then(({ data: row, error }) => (error ? null : row?.published_at ?? null), () => null),
      supabase.rpc("my_dashboard").abortSignal(AbortSignal.timeout(2500))
        .then(({ data: raw, error }) => (error ? null : levelOf(raw)), () => null),
    ]);
    const profile = profileRes.data;
    const role = roleRes.data?.role;
    // No profile or first visit not finished: the page sends them on (login / welcome); no shell meanwhile.
    if (!profile || !profile.onboarded_at) return <>{children}</>;

    const user: ShellUser = {
      name: profile.full_name?.trim() || profile.username || "Member",
      username: profile.username,
      avatarUrl: profile.avatar_url,
      role: isRole(role) ? role : "member",
      level: dash,
    };
    return (
      <ShellFrame user={user} nav={memberNav(openSlugs(sections))} latestAnnouncementAt={latest}>
        {children}
      </ShellFrame>
    );
  } catch (e) {
    unstable_rethrow(e); // Next's own signals (dynamic rendering, redirects) must pass through
    return <>{children}</>;
  }
}
