"use client";
/* The second step for admin and leader screens: a 6-digit code from the authenticator app.
   With no app set up yet, it points to the profile page where it can be added. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/auth-errors";

export function SecondStep({ title = "Confirm it's you" }: { title?: string }) {
  const router = useRouter();
  const [factorId, setFactorId] = useState<string | null | undefined>(undefined);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    createClient().auth.mfa.listFactors().then(({ data }) => {
      const f = data?.totp?.find((x) => x.status === "verified");
      setFactorId(f?.id ?? null);
    }, () => setFactorId(null));
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId || !/^\d{6}$/.test(code)) { setError("Please enter the 6-digit code from your app."); return; }
    setBusy(true); setError(null);
    const supabase = createClient();
    const { data: ch, error: chErr } = await supabase.auth.mfa.challenge({ factorId });
    if (chErr || !ch) { setBusy(false); setError(friendlyError(chErr)); return; }
    const { error: vErr } = await supabase.auth.mfa.verify({ factorId, challengeId: ch.id, code });
    setBusy(false);
    if (vErr) { setError("That code didn't work. Codes change every 30 seconds, so please try the newest one."); setCode(""); return; }
    router.refresh();
  }

  return (
    <section className="au-card au-step" aria-labelledby="au-step-h">
      <h2 id="au-step-h">{title}</h2>
      {factorId === undefined && <p className="au-muted">Checking your sign-in…</p>}
      {factorId === null && (
        <>
          <p>This area needs a code from an authenticator app, such as Google Authenticator or Microsoft Authenticator. You haven&apos;t set one up yet.</p>
          <Link href="/dashboard/profile#authenticator" className="btn btn-hero">Set up the authenticator app</Link>
        </>
      )}
      {factorId && (
        <form onSubmit={submit} noValidate>
          <label htmlFor="au-code">Enter the 6-digit code from your authenticator app</label>
          <input id="au-code" className="au-code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6}
            value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} aria-invalid={!!error} aria-describedby={error ? "au-code-err" : undefined} />
          {error && <p id="au-code-err" className="au-error" role="alert">{error}</p>}
          <button type="submit" className="btn btn-hero" disabled={busy}>{busy ? "Checking…" : "Confirm"}</button>
        </form>
      )}
    </section>
  );
}
