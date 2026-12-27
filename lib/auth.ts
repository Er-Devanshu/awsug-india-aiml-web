/* Who is signed in, checked on the server for every signed-in page and server action (getClaims verifies the
   token; getSession is never used for decisions). Roles come from the database, not from the token. */
import { notFound, redirect } from "next/navigation";
import { loginEnabled } from "./auth-config";
import { createClient } from "./supabase/server";
import type { Role } from "./leaders";
import { hasFreshTotp } from "./second-step";

export type Profile = {
  id: string; full_name: string; email: string; username: string | null; avatar_url: string | null;
  city: string | null; occupation: "student" | "professional" | "other" | null;
  aws_experience: "new" | "some" | "experienced" | null; topics: string[] | null; linkedin_url: string | null;
  show_on_ranking: boolean; promo_opt_in: boolean; coc_accepted_at: string | null; privacy_accepted_at: string | null;
  onboarded_at: string | null; created_at: string; last_active_at: string | null;
};

export type Viewer = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
  aal: "aal1" | "aal2";
  /** True when the second step (authenticator code) was done in the last 12 hours. */
  freshSecondStep: boolean;
  profile: Profile;
  role: Role;
};

/** For signed-in pages. Login off → 404; not signed in → /login; first visit not finished → /welcome. */
export async function requireViewer(path: string, opts: { allowUnonboarded?: boolean } = {}): Promise<Viewer> {
  if (!loginEnabled()) notFound();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect(`/login?next=${encodeURIComponent(path)}`);

  const [{ data: profile }, { data: roleRow }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", claims.sub).maybeSingle<Profile>(),
    supabase.from("user_roles").select("role").eq("user_id", claims.sub).maybeSingle<{ role: Role }>(),
  ]);
  if (!profile) redirect("/login?error=profile");
  if (!profile.onboarded_at && !opts.allowUnonboarded) redirect("/welcome");

  return {
    supabase,
    userId: claims.sub,
    aal: claims.aal === "aal2" ? "aal2" : "aal1",
    freshSecondStep: hasFreshTotp(claims),
    profile,
    role: roleRow?.role ?? "member",
  };
}

/** For server actions: the same checks without redirects. Like requireViewer, someone who hasn't finished the first
    visit gets null, except where the action opts in (the first-visit form itself). */
export async function viewerForAction(opts: { allowUnonboarded?: boolean } = {}): Promise<Viewer | null> {
  if (!loginEnabled()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;
  const [{ data: profile }, { data: roleRow }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", claims.sub).maybeSingle<Profile>(),
    supabase.from("user_roles").select("role").eq("user_id", claims.sub).maybeSingle<{ role: Role }>(),
  ]);
  if (!profile) return null;
  if (!profile.onboarded_at && !opts.allowUnonboarded) return null;
  return { supabase, userId: claims.sub, aal: claims.aal === "aal2" ? "aal2" : "aal1", freshSecondStep: hasFreshTotp(claims), profile, role: roleRow?.role ?? "member" };
}
