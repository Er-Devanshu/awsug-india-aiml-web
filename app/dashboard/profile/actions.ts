"use server";
/* Profile page actions. Each one checks who is signed in again and changes only that person's own row;
   the database decides what is allowed and its errors are turned into plain words. */
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { viewerForAction, type Viewer } from "@/lib/auth";
import { friendlyError } from "@/lib/auth-errors";
import { deleteConfirmed, validateDetails, type DetailsField } from "@/lib/profile";
import { deleteAccountThenPhotos, type AvatarBucket } from "@/lib/avatars";

export type FormState = {
  ok?: string; error?: string; fieldErrors?: Partial<Record<DetailsField, string>>;
  /** What was typed, sent back after an error so the form doesn't lose it when React resets it. */
  values?: Partial<Record<"full_name" | "username" | "city" | "occupation" | "aws_experience" | "linkedin_url", string>>;
};

const signedOut = (): FormState => ({ error: friendlyError("not_signed_in") });

export async function saveDetails(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await viewerForAction();
  if (!viewer) return signedOut();
  const typed = Object.fromEntries(
    (["full_name", "username", "city", "occupation", "aws_experience", "linkedin_url"] as const).map((k) => [k, String(formData.get(k) ?? "")]),
  );
  const checked = validateDetails({
    full_name: formData.get("full_name"),
    username: formData.get("username"),
    city: formData.get("city"),
    occupation: formData.get("occupation"),
    aws_experience: formData.get("aws_experience"),
    topics: formData.getAll("topics"),
    linkedin_url: formData.get("linkedin_url"),
  });
  if (!checked.ok) return { error: "Please check the fields marked above.", fieldErrors: checked.errors, values: typed };

  const v = checked.value;
  const { error } = await viewer.supabase.from("profiles").update({
    full_name: v.full_name, username: v.username, city: v.city, occupation: v.occupation,
    aws_experience: v.aws_experience, topics: v.topics, linkedin_url: v.linkedin_url,
  }).eq("id", viewer.userId);
  if (error) {
    // A unique-name clash may come back as Postgres code 23505 rather than username_taken.
    const text = error.code === "23505" ? friendlyError("username_taken") : friendlyError(error);
    return { error: text, values: typed, fieldErrors: /username/.test(text) ? { username: text } : undefined };
  }
  refresh();
  return { ok: "Your details are saved." };
}

export async function setShowOnRanking(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await viewerForAction();
  if (!viewer) return signedOut();
  const show = formData.get("show_on_ranking") === "on";
  const { error } = await viewer.supabase.from("profiles").update({ show_on_ranking: show }).eq("id", viewer.userId);
  if (error) return { error: friendlyError(error) };
  refresh();
  return { ok: show ? "Your username will be shown on rankings and the streak board." : "Your username won't be shown on rankings or the streak board." };
}

export async function setPromoOptIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await viewerForAction();
  if (!viewer) return signedOut();
  const on = formData.get("promo_opt_in") === "on";
  const { error } = await viewer.supabase.from("profiles").update({ promo_opt_in: on }).eq("id", viewer.userId);
  if (error) return { error: friendlyError(error) };
  refresh();
  return { ok: on ? "We'll email you about events, quizzes, challenges and offers." : "We won't email you news and offers." };
}

export async function removePhoto(_prev: FormState, _formData: FormData): Promise<FormState> {
  const viewer = await viewerForAction();
  if (!viewer) return signedOut();
  const { error } = await viewer.supabase.rpc("remove_my_photo");
  if (error) return { error: friendlyError(error) };
  await clearUploads(viewer.supabase, viewer.userId);
  refresh();
  return { ok: "Your photo is removed." };
}

export async function deleteAccount(_prev: FormState, formData: FormData): Promise<FormState> {
  const viewer = await viewerForAction();
  if (!viewer) return signedOut();
  if (!deleteConfirmed(String(formData.get("confirm") ?? ""), viewer.profile.username)) {
    return { error: "Please type the word shown to confirm." };
  }
  // The account goes first; uploaded photos only once that worked, so a refused delete (last Super admin or leader)
  // keeps them. The session is still valid at that point, so the member may still remove their own files. A failed
  // clean-up never blocks the deletion (lib/avatars.ts, tested).
  const { error } = await deleteAccountThenPhotos(
    () => viewer.supabase.rpc("delete_my_account"),
    viewer.supabase.storage.from("avatars") as unknown as AvatarBucket,
    viewer.userId,
  );
  if (error) {
    if (/\blast_super_admin\b/.test(`${error.message} ${error.details ?? ""} ${error.hint ?? ""}`)) {
      return { error: "You are the only Super admin, so your account can't be deleted yet. Make someone else a Super admin first." };
    }
    if (/\blast_leader\b/.test(`${error.message} ${error.details ?? ""} ${error.hint ?? ""}`)) {
      return { error: "You are the only Community Leader, so your account can't be deleted yet. Make someone else a leader first." };
    }
    return { error: friendlyError(error) };
  }
  await viewer.supabase.auth.signOut();
  redirect("/");
}

/* Per-section saves for the redesigned profile page. Each checks with lib/profile.ts (the same rules as saveDetails)
   and changes only its own columns. They take plain values and send back the saved, tidied values. */
export type SectionResult<V> = { ok?: string; error?: string; fieldErrors?: Partial<Record<DetailsField, string>>; saved?: V };
export type AboutValues = { full_name: string; username: string; city: string | null };
export type LearningValues = { occupation: string | null; aws_experience: string | null; topics: string[]; linkedin_url: string | null };

const pick = (errors: Partial<Record<DetailsField, string>>, keys: DetailsField[]) =>
  Object.fromEntries(keys.filter((k) => errors[k]).map((k) => [k, errors[k]])) as Partial<Record<DetailsField, string>>;

export async function saveAbout(input: { full_name: string; username: string; city: string }): Promise<SectionResult<AboutValues>> {
  const viewer = await viewerForAction();
  if (!viewer) return signedOut();
  // The other details are left empty here, which is always valid, so only these three can fail.
  const checked = validateDetails({ full_name: input?.full_name, username: input?.username, city: input?.city });
  if (!checked.ok) return { error: "Please check the fields marked above.", fieldErrors: pick(checked.errors, ["full_name", "username", "city"]) };
  const v = checked;
  const saved: AboutValues = { full_name: v.value.full_name, username: v.value.username, city: v.value.city };
  const { error } = await viewer.supabase.from("profiles").update(saved).eq("id", viewer.userId);
  if (error) {
    const text = error.code === "23505" ? friendlyError("username_taken") : friendlyError(error);
    return { error: text, fieldErrors: /username/.test(text) ? { username: text } : undefined };
  }
  refresh();
  return { ok: "About you is saved.", saved };
}

export async function saveLearning(input: { occupation: string; aws_experience: string; topics: string[]; linkedin_url: string }): Promise<SectionResult<LearningValues>> {
  const viewer = await viewerForAction();
  if (!viewer) return signedOut();
  const keys: DetailsField[] = ["occupation", "aws_experience", "topics", "linkedin_url"];
  // Name and username are already saved and valid; they are passed only so the shared check can run.
  const checked = validateDetails({
    full_name: viewer.profile.full_name || "x", username: viewer.profile.username || "member",
    occupation: input?.occupation, aws_experience: input?.aws_experience, topics: input?.topics, linkedin_url: input?.linkedin_url,
  });
  const fieldErrors = checked.ok ? {} : pick(checked.errors, keys);
  if (Object.keys(fieldErrors).length) return { error: "Please check the fields marked above.", fieldErrors };
  if (!checked.ok) return { error: friendlyError(null) };
  const { occupation, aws_experience, topics, linkedin_url } = checked.value;
  const saved: LearningValues = { occupation, aws_experience, topics, linkedin_url };
  const { error } = await viewer.supabase.from("profiles").update(saved).eq("id", viewer.userId);
  if (error) return { error: friendlyError(error) };
  refresh();
  return { ok: "Your learning details are saved.", saved };
}

/** Deletes the member's uploaded photos in the "avatars" bucket (folder = their user id), except `keep`.
 *  Best effort: a failure leaves files behind but never blocks what the person asked for. */
async function clearUploads(supabase: Viewer["supabase"], userId: string, keep?: string): Promise<void> {
  try {
    const { data } = await supabase.storage.from("avatars").list(userId, { limit: 100 });
    const paths = (data ?? []).map((f) => `${userId}/${f.name}`).filter((path) => path !== keep);
    if (paths.length) await supabase.storage.from("avatars").remove(paths);
  } catch { /* nothing more to do */ }
}

/** Brings back the photo from the sign-in service (rpc use_login_photo) and tidies away uploaded files. */
export async function switchToLoginPhoto(): Promise<{ ok?: string; error?: string; url?: string | null }> {
  const viewer = await viewerForAction();
  if (!viewer) return signedOut();
  const { data, error } = await viewer.supabase.rpc("use_login_photo");
  if (error) return { error: friendlyError(error) };
  await clearUploads(viewer.supabase, viewer.userId);
  refresh();
  return { ok: "Your sign-in photo is back.", url: typeof data === "string" ? data : null };
}
