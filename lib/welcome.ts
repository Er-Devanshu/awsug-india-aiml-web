/* First-visit form (/welcome): the rules, checked in the browser for quick hints and again on the server
   before anything is saved. The database checks them a third time. Plain module so tests can use it. */

export const USERNAME_RULE = "3 to 20 characters: lowercase letters, numbers and underscores.";
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;
const NAME_MAX = 100;

/** Trims and lowercases what was typed, so "Asha_R " becomes "asha_r". */
export const normaliseUsername = (raw: string) => raw.trim().toLowerCase();

/** Null when the username follows the rule, else a short, kind reason. */
export function usernameProblem(username: string): string | null {
  if (!username) return "Please choose a username.";
  if (username.length < 3) return "Usernames need at least 3 characters.";
  if (username.length > 20) return "Usernames can be at most 20 characters.";
  if (!USERNAME_RE.test(username)) return "Please use only lowercase letters, numbers and underscores.";
  return null;
}

export type WelcomeValues = { fullName: string; username: string; acceptCoc: boolean; acceptPrivacy: boolean; promo: boolean };
export type WelcomeField = "fullName" | "username" | "consent";
export type WelcomeCheck = { ok: true; values: WelcomeValues } | { ok: false; errors: Partial<Record<WelcomeField, string>> };

type Raw = { fullName?: unknown; username?: unknown; acceptCoc?: unknown; acceptPrivacy?: unknown; promo?: unknown };
const text = (v: unknown) => (typeof v === "string" ? v : "");

/** Checks the whole form. The two tick boxes must both be "on"; promo (news and offers) is optional. */
export function checkWelcome(raw: Raw): WelcomeCheck {
  const fullName = text(raw.fullName).trim().replace(/\s+/g, " ");
  const username = normaliseUsername(text(raw.username));
  const errors: Partial<Record<WelcomeField, string>> = {};

  if (!fullName) errors.fullName = "Please enter your full name.";
  else if (fullName.length > NAME_MAX) errors.fullName = `Please keep your name under ${NAME_MAX} characters.`;
  const u = usernameProblem(username);
  if (u) errors.username = u;
  const acceptCoc = text(raw.acceptCoc) === "on";
  const acceptPrivacy = text(raw.acceptPrivacy) === "on";
  if (!acceptCoc || !acceptPrivacy) errors.consent = "Please agree to the Code of Conduct and confirm you have read the Privacy notice.";

  if (Object.keys(errors).length) return { ok: false, errors };
  const promo = text(raw.promo) === "on";
  return { ok: true, values: { fullName, username, acceptCoc, acceptPrivacy, promo } };
}

/** Friendly words for a ?error= code on /login. Unknown codes get the general line. */
export function loginErrorText(code: string | undefined): string | null {
  if (!code) return null;
  if (code === "profile") return "You signed in, but we couldn't load your member profile. Sign out and sign in again, or email us if it keeps happening.";
  if (code === "cancelled") return "Sign-in was cancelled. You can try again whenever you like.";
  if (code === "link_expired") return "That sign-in link has expired or was already used. Enter your email to get a new one.";
  if (code === "link_other_browser") return "Open the link in the same browser you asked for it from, or enter your email again.";
  return "Sign-in didn't work that time. Please try again.";
}
