/* Where Google, LinkedIn and GitHub send people back to. Swaps the one-time code for a session (cookies), then
   goes on to a safe path on this site. First-timers reach /welcome from there, because requireViewer sends them. */
import { NextResponse, type NextRequest } from "next/server";
import { loginEnabled } from "@/lib/auth-config";
import { safeNext } from "@/lib/safe-next";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  if (!loginEnabled()) return new NextResponse("Not found", { status: 404 });
  const url = new URL(request.url);
  const origin = url.origin;
  const code = url.searchParams.get("code");
  const next = safeNext(url.searchParams.get("next"));

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(`${origin}${next}`);
  }
  return NextResponse.redirect(`${origin}/auth/error`);
}
