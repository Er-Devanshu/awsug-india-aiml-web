"use client";
/* Sign in or sign up with email (no password). The email holds a 6-digit code to type here and/or a link that comes
   back through /auth/callback, so the sent step speaks to both. The link only works in this same browser (PKCE).
   New addresses get an account the same way and then go through the usual first visit (/welcome). We never say
   whether an address already has an account. Shown as "Not open yet" while Email is off in Supabase. */
import { useEffect, useRef, useState } from "react";
import { safeNext } from "@/lib/safe-next";
import { emailSentText, resendLabel } from "@/lib/email-step";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RESEND_S = 60;

type AuthErr = { status?: number; code?: string; message: string } | null;

/** Plain words for what Supabase may answer. */
export function emailErrorText(err: NonNullable<AuthErr>, step: "send" | "verify"): string {
  const code = err.code ?? "";
  if (code === "over_email_send_rate_limit" || err.status === 429 || /rate limit|too many/i.test(err.message)) return "We've sent a few emails already. Please wait a minute, then try again.";
  if (code === "email_address_not_authorized") return "We can't send email to that address yet. Please use Google, LinkedIn or GitHub for now.";
  if (code === "otp_expired") return "That code has expired. Send a new one and use it within a few minutes.";
  if (step === "verify") return "That code didn't work. Check the 6 digits and try again, or send a new code.";
  return "We couldn't send the email just now. Please try again, or use one of the buttons above.";
}

async function client() {
  const { createClient } = await import("@/lib/supabase/client"); // loaded on use, not with the page
  return createClient();
}

export function EmailSignIn({ next, open }: { next: string; open: boolean }) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [wait, setWait] = useState(0);
  const codeRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const backRef = useRef(false); // true after "Use a different email", so only then the email field takes focus

  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);
  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
    else if (backRef.current) { backRef.current = false; emailRef.current?.focus(); emailRef.current?.select(); }
  }, [step]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const address = email.trim();
    if (!EMAIL.test(address)) { setError("Please enter an email address like name@example.com."); return; }
    setBusy(true); setError(null);
    const { error: err } = await (await client()).auth.signInWithOtp({ email: address, options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext(next))}` } });
    setBusy(false);
    if (err) { setError(emailErrorText(err, "send")); return; }
    setStep("code"); setCode(""); setWait(RESEND_S);
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    const token = code.replace(/\D/g, "");
    if (token.length !== 6) { setError("Please enter the 6-digit code from the email."); return; }
    setBusy(true); setError(null);
    const { error: err } = await (await client()).auth.verifyOtp({ email: email.trim(), token, type: "email" });
    if (err) { setBusy(false); setError(emailErrorText(err, "verify")); return; }
    location.assign(safeNext(next)); // signed in: first-timers are sent on to /welcome by the page itself
  }

  if (!open) {
    return (
      <div className="au-email">
        <p className="au-or" aria-hidden="true"><span>or</span></p>
        <button type="button" className="btn btn-ghost au-provider is-off" disabled>
          <span>Continue with email</span><small className="au-provider-off">Not open yet</small>
        </button>
      </div>
    );
  }

  if (step === "code") {
    const sent = emailSentText();
    return (
      <form className="au-email" onSubmit={verify} noValidate>
        <p className="au-or" aria-hidden="true"><span>or</span></p>
        <p className="au-email-sent" role="status">{sent.lead} <b>{email.trim()}</b>{sent.after} <span className="au-muted">{sent.spam}</span></p>
        <label htmlFor="au-code-in">Code from the email</label>
        <input id="au-code-in" ref={codeRef} name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={12}
          value={code} onChange={(e) => setCode(e.target.value.replace(/[^\d\s]/g, ""))} className="au-code"
          aria-invalid={!!error} aria-describedby={error ? "au-email-err" : undefined} />
        {error && <p id="au-email-err" className="au-error" role="alert">{error}</p>}
        <button type="submit" className="btn btn-hero au-email-btn" disabled={busy}>{busy ? "Checking…" : "Sign in"}</button>
        <div className="au-email-row">
          <button type="button" className="au-linkbtn" onClick={() => send()} disabled={busy || wait > 0}>
            {resendLabel(wait)}
          </button>
          <button type="button" className="au-linkbtn" onClick={() => { backRef.current = true; setStep("email"); setError(null); setCode(""); }} disabled={busy}>Use a different email</button>
        </div>
      </form>
    );
  }

  return (
    <form className="au-email" onSubmit={send} noValidate>
      <p className="au-or" aria-hidden="true"><span>or</span></p>
      <label htmlFor="au-email-in">Email address</label>
      <input id="au-email-in" ref={emailRef} type="email" name="email" autoComplete="email" inputMode="email" spellCheck={false} required
        value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!error} aria-describedby={error ? "au-email-err au-email-help" : "au-email-help"} />
      <p id="au-email-help" className="au-muted au-small">We&rsquo;ll email you a 6-digit code or a sign-in link. No password needed, for new and returning members alike.</p>
      {error && <p id="au-email-err" className="au-error" role="alert">{error}</p>}
      <button type="submit" className="btn btn-hero au-email-btn" disabled={busy}>{busy ? "Sending…" : "Email me a code"}</button>
    </form>
  );
}
