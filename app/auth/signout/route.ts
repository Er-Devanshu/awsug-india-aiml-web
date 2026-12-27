/* Sign out (POST only, from a form button). Ends the session on the server and goes to the home page. */
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { loginEnabled } from "@/lib/auth-config";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  if (!loginEnabled()) return new NextResponse("Not found", { status: 404 });
  const origin = new URL(request.url).origin;
  // Only this site's own forms may sign someone out.
  const from = request.headers.get("origin");
  if (from && from !== origin) return new NextResponse("Forbidden", { status: 403 });

  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  // 303 so the browser follows with a GET.
  return NextResponse.redirect(`${origin}/`, { status: 303 });
}
