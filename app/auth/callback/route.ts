/* Where Google, LinkedIn, GitHub and the email sign-in link send people back to. Swaps the one-time code (or the
   email link's token) for a session (cookies), then goes on to a safe path on this site. First-timers reach /welcome
   from there, because requireViewer sends them. Anything that fails goes back to /login with a short, safe error code,
   so people can ask for a new email straight away. The decisions live in lib/auth-callback.ts (tested). */
import { NextResponse, type NextRequest } from "next/server";
import { loginEnabled } from "@/lib/auth-config";
import { callbackStep, exchangeErrorCode, loginRedirectPath } from "@/lib/auth-callback";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  if (!loginEnabled()) return new NextResponse("Not found", { status: 404 });
  const url = new URL(request.url);
  const origin = url.origin;
  const step = callbackStep(url.searchParams);
  if (step.kind === "fail") return NextResponse.redirect(`${origin}${loginRedirectPath(step.error, step.next)}`);

  const supabase = await createClient();
  const { error } = step.kind === "exchange"
    ? await supabase.auth.exchangeCodeForSession(step.code)
    : await supabase.auth.verifyOtp({ token_hash: step.tokenHash, type: step.type });
  if (!error) return NextResponse.redirect(`${origin}${step.next}`);
  return NextResponse.redirect(`${origin}${loginRedirectPath(exchangeErrorCode(error), step.next)}`);
}
