"use server";
/* Community Leader actions. Each one checks who is signed in again and leaves the permission decision to the
   database (set_user_role, remove_account and set_page_visibility refuse anyone who isn't allowed). */
import { revalidatePath, updateTag } from "next/cache";
import { viewerForAction } from "@/lib/auth";
import { friendlyError } from "@/lib/auth-errors";
import { canLead, errorHasCode, isRemoveReason, isRole, ROLE_LABEL, TARGET_NEEDS_AUTHENTICATOR } from "@/lib/leaders";
import { SITE_PAGES_TAG } from "@/lib/pages";
import { emptyAvatarFolder, type AvatarBucket } from "@/lib/avatars";

export type ActionState = { ok: boolean; message: string; photosLeft?: string } | null;

const text = (f: FormData, k: string) => {
  const v = f.get(k);
  return typeof v === "string" ? v.trim() : "";
};
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NOT_SIGNED_IN: ActionState = { ok: false, message: friendlyError("not_signed_in") };
const NOT_ALLOWED: ActionState = { ok: false, message: friendlyError("not_allowed") };
const STALE_STEP: ActionState = { ok: false, message: "It's been more than 12 hours since you confirmed with your authenticator app. Refresh the page and enter a new code to carry on." };

export async function changeRole(_prev: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await viewerForAction();
  if (!viewer) return NOT_SIGNED_IN;
  if (!canLead(viewer.role)) return NOT_ALLOWED;
  if (!viewer.freshSecondStep) return STALE_STEP;
  const userId = text(form, "userId");
  const role = text(form, "role");
  const name = text(form, "name").slice(0, 120) || "This member";
  if (!UUID.test(userId)) return { ok: false, message: friendlyError("member_not_found") };
  if (!isRole(role)) return { ok: false, message: friendlyError("role_required") };
  if (viewer.role !== "super_admin" && (role === "leader" || role === "super_admin")) return { ok: false, message: friendlyError("super_admin_only") };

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
  if (!canLead(viewer.role)) return NOT_ALLOWED;
  if (!viewer.freshSecondStep) return STALE_STEP;
  const userId = text(form, "userId");
  const reason = text(form, "reason");
  const name = text(form, "name").slice(0, 120) || "This member";
  if (!UUID.test(userId)) return { ok: false, message: friendlyError("member_not_found") };
  if (userId === viewer.userId) return { ok: false, message: "To delete your own account, go to Profile and choose Delete account." };
  if (!isRemoveReason(reason)) return { ok: false, message: friendlyError("reason_required") };

  // The account goes first; the photos only after that worked (the team may delete any file in the bucket, so this
  // still works once the account is gone). If the clean-up fails, the leader is told and can try again.
  const { error } = await viewer.supabase.rpc("remove_account", { p_user_id: userId, p_reason: reason });
  if (error) return { ok: false, message: friendlyError(error) };
  const clean = await emptyAvatarFolder(viewer.supabase.storage.from("avatars") as unknown as AvatarBucket, userId);
  if (!clean) {
    return { ok: true, photosLeft: userId, message: `${name}'s account has been removed, but we couldn't delete their photos. Please try again.` };
  }
  revalidatePath("/leaders");
  return { ok: true, message: `${name}'s account has been removed.` };
}

/** Tries the photo clean-up again for an account that is already removed. Leaders only. */
export async function retryPhotoCleanup(_prev: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await viewerForAction();
  if (!viewer) return NOT_SIGNED_IN;
  if (!canLead(viewer.role)) return NOT_ALLOWED;
  if (!viewer.freshSecondStep) return STALE_STEP;
  const userId = text(form, "userId");
  if (!UUID.test(userId)) return { ok: false, message: friendlyError("member_not_found") };
  // Only for an account that is already gone: an existing member's photos are never touched from here.
  const { data: still, error: lookErr } = await viewer.supabase.from("profiles").select("id").eq("id", userId).maybeSingle();
  if (lookErr || still) return NOT_ALLOWED;
  const clean = await emptyAvatarFolder(viewer.supabase.storage.from("avatars") as unknown as AvatarBucket, userId);
  if (!clean) return { ok: false, photosLeft: userId, message: "We still couldn't delete the photos. Please try again in a few minutes." };
  revalidatePath("/leaders");
  return { ok: true, message: "The photos have been deleted too." };
}

export async function setPageVisibility(_prev: ActionState, form: FormData): Promise<ActionState> {
  const viewer = await viewerForAction();
  if (!viewer) return NOT_SIGNED_IN;
  if (!canLead(viewer.role)) return NOT_ALLOWED;
  if (!viewer.freshSecondStep) return STALE_STEP;
  const slug = text(form, "slug");
  const visible = text(form, "visible");
  if (!/^[a-z][a-z-]{1,29}$/.test(slug) || (visible !== "1" && visible !== "0")) return { ok: false, message: friendlyError("page_not_found") };

  const { error } = await viewer.supabase.rpc("set_page_visibility", { p_slug: slug, p_visible: visible === "1" });
  if (error) return { ok: false, message: friendlyError(error) };
  updateTag(SITE_PAGES_TAG);
  revalidatePath("/leaders");
  return { ok: true, message: visible === "1" ? "Switched on." : "Switched off." };
}
