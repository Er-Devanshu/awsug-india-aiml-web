"use server";
/* Saves the first-visit form. The viewer is checked again here, the answers are checked again, and the
   database function decides the rest (taken or reserved usernames, consent, already done). */
import { redirect } from "next/navigation";
import { viewerForAction } from "@/lib/auth";
import { friendlyError } from "@/lib/auth-errors";
import { checkWelcome, type WelcomeField } from "@/lib/welcome";

export type WelcomeState = { error: string | null; fields: Partial<Record<WelcomeField, string>> };

export async function completeWelcome(_prev: WelcomeState, formData: FormData): Promise<WelcomeState> {
  const viewer = await viewerForAction({ allowUnonboarded: true });
  if (!viewer) return { error: friendlyError("not_signed_in"), fields: {} };
  if (viewer.profile.onboarded_at) redirect("/dashboard");

  const check = checkWelcome({
    fullName: formData.get("fullName"),
    username: formData.get("username"),
    acceptCoc: formData.get("acceptCoc"),
    acceptPrivacy: formData.get("acceptPrivacy"),
    promo: formData.get("promo"),
  });
  if (!check.ok) return { error: "Please check the answers marked below.", fields: check.errors };

  const v = check.values;
  const { error } = await viewer.supabase.rpc("complete_onboarding", {
    p_full_name: v.fullName,
    p_username: v.username,
    p_accept_coc: v.acceptCoc,
    p_accept_privacy: v.acceptPrivacy,
  });
  if (error) {
    const text = friendlyError(error);
    if (/already finished/.test(text)) redirect("/dashboard");
    const onUsername = /username/i.test(text);
    return { error: text, fields: onUsername ? { username: text } : {} };
  }
  /* News and offers: a separate, optional yes, saved only after the first visit is done. If it fails, the first
     visit still counts; the dashboard says they can turn it on in their profile. */
  if (v.promo) {
    const { error: promoError } = await viewer.supabase.from("profiles").update({ promo_opt_in: true }).eq("id", viewer.userId);
    if (promoError) redirect("/dashboard?note=promo");
  }
  redirect("/dashboard");
}
