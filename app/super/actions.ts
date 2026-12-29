"use server";
/* Super admin action: open or close any page or member section. Only the Super admin switches pages, here in /super;
   Admins and Community Leaders have no page controls. It checks who is signed in again, needs the Super admin role
   and an authenticator code from the last 12 hours, and leaves the final say to the database (set_page_visibility
   refuses anyone else). */
import { refresh, revalidatePath, updateTag } from "next/cache";
import { viewerForAction, type Viewer } from "@/lib/auth";
import { friendlyError } from "@/lib/auth-errors";
import { SITE_PAGES_TAG } from "@/lib/pages";
import type { ActionState } from "@/app/leaders/actions";

const STALE_STEP: ActionState = { ok: false, message: "It's been more than 12 hours since you confirmed with your authenticator app. Refresh the page and enter a new code to carry on." };

const SLUG_RE = /^[a-z][a-z-]{1,29}$/;
const SUPER_ONLY_PAGES = "Only the Super admin can switch pages.";

/** Friendly text for switch errors. The database's super_admin_only on a page means only the Super admin may switch it. */
function pageError(err: unknown): string {
  const text = friendlyError(err);
  return text === friendlyError("super_admin_only") ? SUPER_ONLY_PAGES : text;
}

const switchedText = (label: string, on: boolean) => `Done. ${label} is now ${on ? "open" : "closed"}.`;

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v.trim() : "";
};

type Gate = { viewer: Viewer; slug: string } | { fail: ActionState };
async function superGate(form: FormData): Promise<Gate> {
  const viewer = await viewerForAction();
  if (!viewer) return { fail: { ok: false, message: friendlyError("not_signed_in") } };
  if (viewer.role !== "super_admin") return { fail: { ok: false, message: SUPER_ONLY_PAGES } };
  if (!viewer.freshSecondStep) return { fail: STALE_STEP };
  const slug = text(form, "slug");
  if (!SLUG_RE.test(slug)) return { fail: { ok: false, message: friendlyError("page_not_found") } };
  return { viewer, slug };
}

/** The public menu, the sitemap and every team page read site_pages: expire the cached list and redraw. */
function afterSwitch() {
  updateTag(SITE_PAGES_TAG);
  revalidatePath("/super");
  revalidatePath("/leaders");
  revalidatePath("/admin");
  refresh();
}

async function labelOf(viewer: Viewer, slug: string): Promise<string | null> {
  const { data, error } = await viewer.supabase.from("site_pages").select("label").eq("slug", slug).maybeSingle();
  if (error || !data) return null;
  return typeof data.label === "string" && data.label ? data.label : slug;
}

/** Form: slug, visible ("1" open, "0" close). Opens or closes any page or member section. */
export async function setPageLive(_prev: ActionState, form: FormData): Promise<ActionState> {
  const g = await superGate(form);
  if ("fail" in g) return g.fail;
  const visible = text(form, "visible");
  if (visible !== "1" && visible !== "0") return { ok: false, message: friendlyError("choice_required") };

  const { error } = await g.viewer.supabase.rpc("set_page_visibility", { p_slug: g.slug, p_visible: visible === "1" });
  if (error) return { ok: false, message: pageError(error) };
  afterSwitch();
  const label = await labelOf(g.viewer, g.slug);
  return { ok: true, message: switchedText(label ?? "The page", visible === "1") };
}
