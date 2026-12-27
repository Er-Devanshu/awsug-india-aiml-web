"use client";
/* Authenticator app (TOTP): set it up with a QR code or a key, or remove it after a fresh code.
   Runs in the browser with the person's own session; Supabase checks every step. */
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/auth-errors";

type Phase = "loading" | "none" | "scan" | "verified" | "remove";
type Enrol = { id: string; qr: string; secret: string };

const BAD_CODE = "That code didn't work. Codes change every 30 seconds, so please try the newest one.";

function CodeField({ id, code, setCode, error }: { id: string; code: string; setCode: (v: string) => void; error: string | null }) {
  return (
    <div className="au-field db-field">
      <label htmlFor={id}>6-digit code from your authenticator app</label>
      <input id={id} className="au-code db-code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6}
        value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : undefined} />
      {error && <p id={`${id}-err`} className="au-error db-error" role="alert">{error}</p>}
    </div>
  );
}

export function Authenticator({ needsIt }: { /** True for admins and leaders, whose dashboards need the app. */ needsIt: boolean }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("loading");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [enrol, setEnrol] = useState<Enrol | null>(null);
  const [needCode, setNeedCode] = useState(true);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const { data, error: e } = await createClient().auth.mfa.listFactors();
    if (e) { setError(friendlyError(e)); setPhase("none"); return; }
    const f = data?.totp?.find((x) => x.status === "verified");
    setFactorId(f?.id ?? null);
    setPhase(f ? "verified" : "none");
  }, []);

  useEffect(() => { load(); }, [load]);

  const reset = () => { setCode(""); setError(null); };

  async function startSetup() {
    reset(); setDone(null); setBusy(true);
    const supabase = createClient();
    // Clear away a set-up that was started earlier but never finished.
    const { data: list } = await supabase.auth.mfa.listFactors();
    for (const f of list?.all ?? []) {
      if (f.factor_type === "totp" && f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
    }
    const { data, error: e } = await supabase.auth.mfa.enroll({ factorType: "totp" });
    setBusy(false);
    if (e || !data) { setError(friendlyError(e)); return; }
    setEnrol({ id: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
    setPhase("scan");
  }

  async function cancelSetup() {
    if (enrol) await createClient().auth.mfa.unenroll({ factorId: enrol.id }).catch(() => null);
    setEnrol(null); reset(); setPhase("none");
  }

  async function verify(id: string): Promise<boolean> {
    if (!/^\d{6}$/.test(code)) { setError("Please enter the 6-digit code from your app."); return false; }
    const supabase = createClient();
    const { data: ch, error: chErr } = await supabase.auth.mfa.challenge({ factorId: id });
    if (chErr || !ch) { setError(friendlyError(chErr)); return false; }
    const { error: vErr } = await supabase.auth.mfa.verify({ factorId: id, challengeId: ch.id, code });
    if (vErr) { setError(BAD_CODE); setCode(""); return false; }
    return true;
  }

  async function finishSetup(e: React.FormEvent) {
    e.preventDefault();
    if (!enrol) return;
    setBusy(true); setError(null);
    const ok = await verify(enrol.id);
    setBusy(false);
    if (!ok) return;
    setEnrol(null); setCode(""); setDone("The authenticator app is set up.");
    await load();
    router.refresh();
  }

  async function startRemove() {
    reset(); setDone(null);
    const { data } = await createClient().auth.mfa.getAuthenticatorAssuranceLevel();
    setNeedCode(data?.currentLevel !== "aal2");
    setPhase("remove");
  }

  async function confirmRemove(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId) return;
    setBusy(true); setError(null);
    if (needCode && !(await verify(factorId))) { setBusy(false); return; }
    const { error: uErr } = await createClient().auth.mfa.unenroll({ factorId });
    setBusy(false);
    if (uErr) { setError(friendlyError(uErr)); return; }
    setCode(""); setDone("The authenticator app is removed.");
    await load();
    router.refresh();
  }

  async function copyKey() {
    if (!enrol) return;
    try { await navigator.clipboard.writeText(enrol.secret); setCopied(true); } catch { setCopied(false); }
  }

  return (
    <section className="db-card" id="authenticator" aria-labelledby="db-auth-h" tabIndex={-1}>
      <h2 id="db-auth-h">Authenticator app</h2>
      {phase === "loading" && <p className="db-text" role="status">Checking your sign-in…</p>}

      {phase === "none" && (
        <>
          <p className="db-text">An authenticator app, such as Google Authenticator or Microsoft Authenticator, gives you a new 6-digit code every 30 seconds. It adds a second check that only you can pass.</p>
          <p className="db-text">{needsIt ? "You need it to open the admin and leader dashboards." : "It is needed for admins and Community Leaders. For members it is optional."}</p>
          <button type="button" className="btn btn-hero" onClick={startSetup} disabled={busy}>{busy ? "Starting…" : "Set up"}</button>
        </>
      )}

      {phase === "scan" && enrol && (
        <form onSubmit={finishSetup} className="db-form" noValidate>
          <ol className="db-steps">
            <li>Open your authenticator app and add a new account.</li>
            <li>Scan this QR code, or type the key below.</li>
            <li>Enter the 6-digit code the app shows.</li>
          </ol>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="db-qr" src={enrol.qr} alt="QR code to add this site to your authenticator app" width={180} height={180} />
          <div className="au-field db-field">
            <label htmlFor="db-secret">Key, if you can&apos;t scan the code</label>
            <div className="db-copy">
              <input id="db-secret" className="db-mono" value={enrol.secret} readOnly onFocus={(e) => e.currentTarget.select()} />
              <button type="button" className="btn btn-ghost" onClick={copyKey}>Copy</button>
            </div>
            <p className="db-hint" role="status">{copied ? "Key copied." : ""}</p>
          </div>
          <CodeField id="db-setup-code" code={code} setCode={setCode} error={error} />
          <div className="au-actions db-actions">
            <button type="submit" className="btn btn-hero" disabled={busy}>{busy ? "Checking…" : "Finish set-up"}</button>
            <button type="button" className="btn btn-ghost" onClick={cancelSetup} disabled={busy}>Cancel</button>
          </div>
        </form>
      )}

      {phase === "verified" && (
        <>
          <p className="db-text"><strong>Set up.</strong> Your authenticator app is ready to use.</p>
          <button type="button" className="btn btn-ghost" onClick={startRemove}>Remove the authenticator app</button>
        </>
      )}

      {phase === "remove" && (
        <form onSubmit={confirmRemove} className="db-form" noValidate>
          <p className="db-text db-warn">{needsIt
            ? "Without the app you will lose access to the admin and leader dashboards until you set it up again."
            : "Admins and Community Leaders lose access to their dashboards without the app. As a member, you can remove it."}</p>
          {needCode ? <CodeField id="db-remove-code" code={code} setCode={setCode} error={error} />
            : error && <p className="au-error db-error" role="alert">{error}</p>}
          <div className="au-actions db-actions">
            <button type="submit" className="btn db-btn-danger" disabled={busy}>{busy ? "Removing…" : "Remove the authenticator app"}</button>
            <button type="button" className="btn btn-ghost" onClick={() => { reset(); setPhase("verified"); }} disabled={busy}>Keep it</button>
          </div>
        </form>
      )}

      {phase !== "scan" && phase !== "remove" && error && <p className="au-error db-error" role="alert">{error}</p>}
      {done && <p className="au-ok db-ok" role="status">{done}</p>}
    </section>
  );
}
