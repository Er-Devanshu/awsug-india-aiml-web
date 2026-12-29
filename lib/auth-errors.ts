/* Database error codes (raised by the Supabase functions) turned into plain, kind sentences. */
const TEXT: Record<string, string> = {
  not_signed_in: "Please sign in again to carry on.",
  name_required: "Please enter your full name.",
  username_required: "Please choose a username.",
  consent_required: "Please agree to the Code of Conduct and the Privacy notice to continue.",
  already_done: "You have already finished this step.",
  username_taken: "That username is taken. Please try another.",
  username_reserved: "That username is reserved. Please try another.",
  not_allowed: "You don't have permission to do that.",
  role_required: "Please choose a role.",
  member_not_found: "We couldn't find that member. They may have deleted their account.",
  last_leader: "There must always be at least one Community Leader. Make someone else a leader first.",
  last_super_admin: "There must always be at least one Super admin. Make someone else a Super admin first.",
  super_admin_only: "Only a Super admin can give or take away the Community Leader and Super admin roles.",
  second_step_required: "This needs the authenticator app. Please confirm with a code from your app first.",
  page_not_found: "We couldn't find that page.",
  always_on: "This page is always open and can't be closed.",
  page_not_ready: "This page isn't ready yet, so it can't be opened.",
  nothing_to_change: "This page is already switched that way.",
  reason_required: "Please choose a reason.",
  remove_role_first: "Change this person's role to Member before removing their account.",
  choice_required: "Please choose what you'd like to do.",
  photo_not_found: "We couldn't find that photo. Please try uploading it again.",
  learning_not_found: "We couldn't find that learning pick. It may have been taken down.",
  "23514": "One of the values isn't in the right form. Please check and try again.",
};

export const FALLBACK_ERROR = "Something went wrong. Please try again in a moment.";

/** Finds a known code in a Supabase/PostgREST error (its message, code, details or hint) and returns friendly text. */
export function friendlyError(err: unknown): string {
  if (!err) return FALLBACK_ERROR;
  const e = err as { message?: string; code?: string; details?: string; hint?: string };
  const parts = typeof err === "string" ? [err] : [e.message, e.code, e.details, e.hint];
  for (const p of parts) {
    if (!p) continue;
    const s = String(p).trim();
    if (TEXT[s]) return TEXT[s];
    const hit = Object.keys(TEXT).find((k) => k !== "23514" && new RegExp(`\\b${k}\\b`).test(s));
    if (hit) return TEXT[hit];
  }
  if (e.code === "23514") return TEXT["23514"];
  return FALLBACK_ERROR;
}
