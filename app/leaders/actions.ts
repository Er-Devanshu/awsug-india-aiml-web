"use server";
/* Community Leader actions. Each one checks who is signed in again and leaves the permission decision to the
   database (set_user_role, remove_account and set_page_visibility refuse anyone who isn't allowed). */
import { revalidatePath, updateTag } from "next/cache";
import { viewerForAction } from "@/lib/auth";
import { friendlyError } from "@/lib/auth-errors";
import { errorHasCode, isRemoveReason, isRole, ROLE_LABEL, TARGET_NEEDS_AUTHENTICATOR } from "@/lib/leaders";
import { SITE_PAGES_TAG } from "@/lib/pages";

export type ActionState = { ok: boolean; message: string } | null;

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v.trim() : "";
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NOT_SIGNED_IN: ActionState = { ok: false, message: friendlyError("not_signed_in") };
const NOT_ALLOWED: ActionState = { ok: false, message: friendlyError("not_allowed") };

export async function changeRole(_prev: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await viewerForAction();
  if (!viewer) return NOT_SIGNED_IN;
  if (viewer.role !== "leader") return NOT_ALLOWED;
  const userId = text(form, "userId");
  const role = text(form, "role");
  const name = text(form, "name").slice(0, 120) || "This member";
  if (!UUID.test(userId)) return { ok: false, message: friendlyError("member_not_found") };
  if (!isRole(role)) return { ok: false, message: friendlyError("role_required") };

  const { error } = await viewer.supabase.rpc("set_user_role", { p_user_id: userId, p_role: role });
  if (error) {
    /* The viewer has a fresh code, so the missing second step belongs to the person being promoted. */
    if (viewer.freshSecondStep && errorHasCode(error, "second_step_required")) return { ok: false, message: TARGET_NEEDS_AUTHENTICATOR };
    return { ok: false, message: friendlyError(error) };
  }
  revalidatePath("/leaders");
  return { ok: true, message: `Done. ${name} is now ${role === "admin" ? "an" : "a"} ${ROLE_LABEL[role]}.` };
}

export async function removeAccount(_prev: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await viewerForAction();
  if (!viewer) return NOT_SIGNED_IN;
  if (viewer.role !== "leader") return NOT_ALLOWED;
  const userId = text(form, "userId");
  const reason = text(form, "reason");
  const name = text(form, "name").slice(0, 120) || "This member";
  if (!UUID.test(userId)) return { ok: false, message: friendlyError("member_not_found") };
  if (userId === viewer.userId) return { ok: false, message: "To delete your own account, go to Profile and choose Delete account." };
  if (!isRemoveReason(reason)) return { ok: false, message: friendlyError("reason_required") };

  await removeAvatarFolder(viewer.supabase, userId);
  const { error } = await viewer.supabase.rpc("remove_account", { p_user_id: userId, p_reason: reason });
  if (error) return { ok: false, message: friendlyError(error) };
  revalidatePath("/leaders");
  return { ok: true, message: `${name}'s account has been removed.` };
}

/** Deletes the member's photo folder (<user id>/ in the "avatars" bucket) before their account goes. Best effort: a
    failure never blocks the removal, and nothing about the member is logged. */
async function removeAvatarFolder(supabase: NonNullable<Awaited<ReturnType<typeof viewerForAction>>>["supabase"], userId: string) {
  try {
    const bucket = supabase.storage.from("avatars");
    for (let round = 0; round < 10; round++) {
      const { data, error } = await bucket.list(userId, { limit: 100 });
      if (error || !data?.length) return;
      const paths = data.filter((f) => f.name).map((f) => `${userId}/${f.name}`);
      const { error: rmError } = await bucket.remove(paths);
      if (rmError || data.length < 100) return;
    }
  } catch {
    /* Cleanup is optional; the account removal carries on. */
  }
}

export async function setPageVisibility(_prev: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await viewerForAction();
  if (!viewer) return NOT_SIGNED_IN;
  if (viewer.role !== "leader") return NOT_ALLOWED;
  const slug = text(form, "slug");
  const visible = text(form, "visible");
  if (!/^[a-z][a-z-]{1,29}$/.test(slug) || (visible !== "1" && visible !== "0")) return { ok: false, message: friendlyError("page_not_found") };

  const { error } = await viewer.supabase.rpc("set_page_visibility", { p_slug: slug, p_visible: visible === "1" });
  if (error) return { ok: false, message: friendlyError(error) };
  updateTag(SITE_PAGES_TAG);
  revalidatePath("/leaders");
  return { ok: true, message: visible === "1" ? "Switched on." : "Switched off." };
}
