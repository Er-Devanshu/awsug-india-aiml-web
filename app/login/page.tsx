import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { LoginView } from "@/components/auth/LoginView";
import { loginEnabled } from "@/lib/auth-config";
import { enabledProviders } from "@/lib/providers";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";
import "../styles/login.css";
import { getCommunity } from "@/lib/meetup-page";
import { loginErrorText } from "@/lib/welcome";

export const metadata: Metadata = {
  title: "Log in · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

type Search = Promise<{ next?: string | string[]; error?: string | string[] }>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/* Sign-in with Google, LinkedIn or GitHub. Off (page not found) until member sign-in is switched on.
   Someone already signed in goes straight on to where they were heading, unless their profile couldn't be loaded. */
export default async function LoginPage({ searchParams }: { searchParams: Search }) {
  if (!loginEnabled()) notFound();
  const sp = await searchParams;
  const next = safeNext(one(sp.next));

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const signedIn = Boolean(data?.claims?.sub);
  const code = one(sp.error);
  // Signed in but the member profile couldn't be loaded: stay here with a way to sign out, instead of
  // sending them on to a page that would only send them back (an endless loop).
  const stuck = signedIn && code === "profile";
  if (signedIn && !stuck) redirect(next);

  const [providers, { members }] = await Promise.all([enabledProviders(), getCommunity()]);
  return <LoginView next={next} error={loginErrorText(code)} providers={providers} members={members} signOut={stuck} />;
}
