import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { LoginView } from "@/components/auth/LoginView";
import { loginEnabled } from "@/lib/auth-config";
import { enabledProviders } from "@/lib/providers";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";
import { loginErrorText } from "@/lib/welcome";

export const metadata: Metadata = {
  title: "Log in · AWS User Group India AI/ML",
  robots: { index: false, follow: false },
};

type Search = Promise<{ next?: string | string[]; error?: string | string[] }>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/* Sign-in with Google, LinkedIn or GitHub. Off (page not found) until member sign-in is switched on.
   Someone already signed in goes straight on to where they were heading. */
export default async function LoginPage({ searchParams }: { searchParams: Search }) {
  if (!loginEnabled()) notFound();
  const sp = await searchParams;
  const next = safeNext(one(sp.next));

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.sub) redirect(next);

  const providers = await enabledProviders();
  return <LoginView next={next} error={loginErrorText(one(sp.error))} providers={providers} />;
}
