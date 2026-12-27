/* What /auth/callback should do with what it was given. Pure, so it can be tested without Supabase.
   It handles three ways back: a provider (Google, LinkedIn, GitHub) or the email link with ?code= (PKCE),
   an email link with ?token_hash=&type= (if the email template uses it), and errors Supabase puts in the query.
   Failures go back to /login with a short, safe code (see loginErrorText in lib/welcome.ts), never raw error text. */
import { safeNext } from "./safe-next.ts";

export type LoginErrorCode = "link_expired" | "link_other_browser" | "cancelled" | "failed";

/** Email-link types we accept for ?token_hash= links. */
const HASH_TYPES = ["email", "magiclink", "signup"] as const;
export type HashType = (typeof HASH_TYPES)[number];

export type CallbackStep =
  | { kind: "exchange"; code: string; next: string }
  | { kind: "verify"; tokenHash: string; type: HashType; next: string }
  | { kind: "fail"; error: LoginErrorCode; next: string };

const EXPIRED = new Set(["otp_expired", "flow_state_expired", "flow_state_not_found"]);

/** Reads the callback's query and decides the first step. */
export function callbackStep(params: URLSearchParams): CallbackStep {
  const next = safeNext(params.get("next"));
  const err = params.get("error");
  const errCode = params.get("error_code") ?? "";
  if (err || errCode) {
    if (EXPIRED.has(errCode)) return { kind: "fail", error: "link_expired", next };
    // Pressing Cancel at GitHub, Google or LinkedIn comes back as access_denied (sometimes only in the code or the
    // description, depending on the provider), and gets its own gentle message.
    const desc = params.get("error_description") ?? "";
    if (err === "access_denied" || errCode === "access_denied" || /\b(denied|cancel(l)?ed)\b/i.test(desc)) return { kind: "fail", error: "cancelled", next };
    return { kind: "fail", error: "failed", next };
  }
  const code = params.get("code");
  if (code) return { kind: "exchange", code, next };
  const tokenHash = params.get("token_hash");
  const type = params.get("type") as HashType | null;
  if (tokenHash && type && (HASH_TYPES as readonly string[]).includes(type)) return { kind: "verify", tokenHash, type, next };
  return { kind: "fail", error: "failed", next };
}

type AuthErr = { code?: string; name?: string; message?: string } | null | undefined;

/** Turns a failed code exchange or link check into a safe /login error code. */
export function exchangeErrorCode(err: AuthErr): LoginErrorCode {
  if (!err) return "failed";
  const code = err.code ?? "";
  // The verifier lives in a cookie set by the browser that asked for the email; another browser doesn't have it.
  if (code === "pkce_code_verifier_not_found" || code === "bad_code_verifier" || err.name === "AuthPKCECodeVerifierMissingError") return "link_other_browser";
  if (EXPIRED.has(code) || /expired|already (been )?used|invalid.*(link|grant|code)/i.test(err.message ?? "")) return "link_expired";
  return "failed";
}

/** Where to send someone after a failure: /login with the code, keeping a safe next path. */
export function loginRedirectPath(error: LoginErrorCode, next: string): string {
  const q = new URLSearchParams({ error });
  const safe = safeNext(next);
  if (safe !== "/dashboard") q.set("next", safe);
  return `/login?${q.toString()}`;
}
