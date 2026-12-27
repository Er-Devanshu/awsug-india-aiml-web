import { test } from "node:test";
import assert from "node:assert/strict";
import { callbackStep, exchangeErrorCode, loginRedirectPath } from "./auth-callback.ts";
import { emailSentText, resendLabel } from "./email-step.ts";

const q = (s: string) => new URLSearchParams(s);

test("a code is swapped for a session, with a safe next path", () => {
  assert.deepEqual(callbackStep(q("code=abc&next=%2Fleaders")), { kind: "exchange", code: "abc", next: "/leaders" });
  assert.deepEqual(callbackStep(q("code=abc")), { kind: "exchange", code: "abc", next: "/dashboard" });
  for (const bad of ["https://evil.com", "//evil.com", "/about", "javascript:alert(1)"]) {
    assert.equal(callbackStep(q(`code=abc&next=${encodeURIComponent(bad)}`)).next, "/dashboard", bad);
  }
});

test("an email link with a token hash is checked, other types are refused", () => {
  assert.deepEqual(callbackStep(q("token_hash=h1&type=email&next=%2Fwelcome")), { kind: "verify", tokenHash: "h1", type: "email", next: "/welcome" });
  assert.equal(callbackStep(q("token_hash=h1&type=recovery")).kind, "fail");
  assert.equal(callbackStep(q("token_hash=h1")).kind, "fail");
});

test("no code at all goes back to /login with the general error", () => {
  assert.deepEqual(callbackStep(q("")), { kind: "fail", error: "failed", next: "/dashboard" });
});

test("errors in the query map to safe codes", () => {
  assert.equal(callbackStep(q("error=access_denied")).kind, "fail");
  assert.equal((callbackStep(q("error=access_denied")) as { error: string }).error, "cancelled");
  // Supabase sends an expired email link back as access_denied with otp_expired
  assert.equal((callbackStep(q("error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid")) as { error: string }).error, "link_expired");
  assert.equal((callbackStep(q("error=server_error&error_description=<script>")) as { error: string }).error, "failed");
  // an error wins over a code
  assert.equal(callbackStep(q("code=abc&error=access_denied")).kind, "fail");
});

test("exchange errors: other browser, expired or used, anything else", () => {
  assert.equal(exchangeErrorCode({ name: "AuthPKCECodeVerifierMissingError", code: "pkce_code_verifier_not_found", message: "PKCE code verifier not found in storage." }), "link_other_browser");
  assert.equal(exchangeErrorCode({ code: "bad_code_verifier" }), "link_other_browser");
  assert.equal(exchangeErrorCode({ code: "flow_state_expired" }), "link_expired");
  assert.equal(exchangeErrorCode({ code: "flow_state_not_found" }), "link_expired");
  assert.equal(exchangeErrorCode({ code: "otp_expired" }), "link_expired");
  assert.equal(exchangeErrorCode({ message: "invalid flow state, no valid flow state found" }), "failed");
  assert.equal(exchangeErrorCode({ message: "Email link is invalid or has expired" }), "link_expired");
  assert.equal(exchangeErrorCode({ code: "unexpected_failure", message: "boom" }), "failed");
  assert.equal(exchangeErrorCode(null), "failed");
});

test("the /login redirect carries only the code and a safe next path", () => {
  assert.equal(loginRedirectPath("link_expired", "/dashboard"), "/login?error=link_expired");
  assert.equal(loginRedirectPath("cancelled", "/leaders"), "/login?error=cancelled&next=%2Fleaders");
  assert.equal(loginRedirectPath("failed", "https://evil.com"), "/login?error=failed");
});

test("the sent step works for a code or a link", () => {
  const t = emailSentText();
  assert.match(t.lead, /We sent a sign-in email to/);
  assert.match(t.after, /Type the 6-digit code, or open the link in this same browser\./);
  assert.doesNotMatch(t.lead + t.after, /!/);
  assert.equal(resendLabel(0), "Send a new code");
  assert.equal(resendLabel(12), "Send a new code in 12 s");
});

test("callback: Cancel at the provider shows the cancelled message, however it is reported", () => {
  for (const s of [
    "error=access_denied&error_description=The+user+has+denied+your+application+access.",
    "error=server_error&error_code=access_denied",
    "error=server_error&error_description=User+cancelled+the+login",
  ]) assert.equal((callbackStep(q(s)) as { error: string }).error, "cancelled", s);
  // Real failures and expired links keep their own codes.
  assert.equal((callbackStep(q("error=server_error&error_description=Unable+to+exchange+external+code")) as { error: string }).error, "failed");
  assert.equal((callbackStep(q("error=access_denied&error_code=otp_expired")) as { error: string }).error, "link_expired");
});
