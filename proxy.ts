/* Runs only on the signed-in routes (see matcher) to keep the Supabase session fresh.
   With member sign-in off it does nothing, and those pages answer "page not found" themselves. */
import { NextResponse, type NextRequest } from "next/server";
import { loginEnabled } from "@/lib/auth-config";
import { updateSession } from "@/lib/supabase/proxy";
import { previewAllowed } from "@/lib/dashboard";
import { noStore } from "@/lib/no-store";

export async function proxy(request: NextRequest) {
  return noStore(await route(request));
}

async function route(request: NextRequest): Promise<NextResponse> {
  const path = request.nextUrl.pathname;
  // Tells the member-area layouts which page this is (they skip the shell on the preview, which draws its own).
  // Set on the request itself, so updateSession's NextResponse.next({ request }) passes it on too; any copy the
  // browser sent is overwritten.
  request.headers.set("x-pathname", path);
  // The local-only sample preview (/dashboard/preview and everything under it) needs no sign-in. Outside local
  // development it answers a real 404 here: the page's own notFound() would arrive after /dashboard/loading.tsx has
  // already sent a 200.
  if (path === "/dashboard/preview" || path.startsWith("/dashboard/preview/")) {
    return previewAllowed() ? NextResponse.next({ request: { headers: request.headers } }) : NextResponse.rewrite(new URL("/_preview-not-available", request.url));
  }
  if (!loginEnabled()) {
    // Sign-in off: /dashboard answers a real 404 here, because its loading.tsx would send a 200 before the page's
    // own "not found". The other signed-in pages answer 404 themselves.
    if (path.startsWith("/dashboard")) return NextResponse.rewrite(new URL("/_signin-off", request.url));
    return NextResponse.next({ request: { headers: request.headers } });
  }
  return updateSession(request);
}

export const config = {
  matcher: ["/login", "/welcome", "/dashboard/:path*", "/admin/:path*", "/leaders/:path*", "/super/:path*", "/auth/:path*"],
};
