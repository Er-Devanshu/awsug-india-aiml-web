"use client";
/* Security: the authenticator app (TOTP) in three steps. The logic is copied from components/dashboard/Authenticator.tsx
   (same Supabase calls, same checks, same true statements); only the layout is new. Runs in the browser with the
   person's own session and Supabase checks every step. In the preview it is shown but does nothing and calls nothing.
   Keeps id="authenticator" because the admin and leader second-step screen links to /dashboard/profile#authenticator. */
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/auth-errors";

type Phase = "loading" | "none" | "scan" | "verified" | "remove";
type Enrol = { id: string; qr: string; secret: string };

const BAD_CODE = "That code didn't work. Codes change every 30 seconds, so please try the newest one.";
const BACKUP = "Keep your authenticator app backed up, or keep the key somewhere safe, so you can add this site again on a new phone.";

function CodeField({ id, code, setCode, error }: { id: string; code: string; setCode: (v: string) => void; error: string | null }) {
  return (
    <div className="pf-field">
      <label htmlFor={id}>6-digit code from your authenticator app</label>
      <input id={id} className="pf-code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6}
        value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : undefined} />
      {error && <p id={`${id}-err`} className="pf-err" role="alert">{error}</p>}
    </div>
  );
}

const STEPS = [
  { n: 1, title: "Install an authenticator app", text: "Such as Google Authenticator or Microsoft Authenticator, on your phone." },
  { n: 2, title: "Scan the QR code or type the key", text: "In the app, add a new account." },
  { n: 3, title: "Enter the 6-digit code", text: "The app shows a new code every 30 seconds." },
];

function StepList({ at, children }: { at: 1 | 2 | 3; children?: React.ReactNode }) {
  return (
    <ol className="pf-auth-steps">
      {STEPS.map((s) => (
        <li key={s.n} className={s.n < at ? "pf-auth-step pf-auth-done" : s.n === at ? "pf-auth-step pf-auth-now" : "pf-auth-step"}
          aria-current={s.n === at ? "step" : undefined}>
          <span className="pf-auth-n" aria-hidden="true">{s.n}</span>
          <div className="pf-auth-body">
            <p className="pf-auth-title">{s.title}</p>
            <p className="pf-hint">{s.text}</p>
            {s.n === at && children}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function SecuritySection({ needsIt, preview = false }: { /** True for admins and leaders. */ needsIt: boolean; preview?: boolean }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>(preview ? "none" : "loading");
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

  useEffect(() => { if (!preview) load(); }, [load, preview]);

  const reset = () => { setCode(""); setError(null); };

  async function startSetup() {
    if (preview) return;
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
    setCopied(false);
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
    if (preview) return;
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
    <section className="pf-card" id="authenticator" aria-labelledby="pf-auth-h" tabIndex={-1}>
      <h2 id="pf-auth-h" className="pf-h2">Security</h2>
      <p className="pf-sub">An authenticator app gives you a new 6-digit code every 30 seconds. It adds a second check that only you can pass.</p>
      {phase === "loading" && <p className="pf-text" role="status">Checking your sign-in…</p>}

      {phase === "none" && (
        <>
          <p className="pf-text">{needsIt ? "You need it to open the admin and leader dashboards." : "It is needed for admins and Community Leaders. For members it is optional."}</p>
          <StepList at={1}>
            <div className="pf-auth-act">
              <button type="button" className="pf-btn" onClick={startSetup} disabled={busy || preview}>
                {busy ? "Starting…" : "I have an app, show the code"}
              </button>
              {preview && <p className="pf-hint">The authenticator app can&apos;t be set up in the preview.</p>}
            </div>
          </StepList>
        </>
      )}

      {phase === "scan" && enrol && (
        <form onSubmit={finishSetup} className="pf-form" noValidate>
          <StepList at={2}>
            <div className="pf-auth-scan">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="pf-qr" src={enrol.qr} alt="QR code to add this site to your authenticator app" width={180} height={180} />
              <div className="pf-field">
                <label htmlFor="pf-secret">Key, if you can&apos;t scan the code</label>
                <div className="pf-copy">
                  <input id="pf-secret" className="pf-mono" value={enrol.secret} readOnly onFocus={(e) => e.currentTarget.select()} />
                  <button type="button" className="pf-btn pf-btn-quiet" onClick={copyKey}>Copy</button>
                </div>
                <p className="pf-hint" role="status">{copied ? "Key copied." : ""}</p>
              </div>
            </div>
          </StepList>
          <div className="pf-auth-final">
            <CodeField id="pf-setup-code" code={code} setCode={setCode} error={error} />
            <div className="pf-auth-act">
              <button type="submit" className="pf-btn" disabled={busy}>{busy ? "Checking…" : "Finish set-up"}</button>
              <button type="button" className="pf-btn pf-btn-quiet" onClick={cancelSetup} disabled={busy}>Cancel</button>
            </div>
          </div>
          <p className="pf-note">{BACKUP}</p>
        </form>
      )}

      {phase === "verified" && (
        <>
          <p className="pf-text pf-auth-ok"><strong>Set up.</strong> Your authenticator app is ready to use.</p>
          <p className="pf-note">{BACKUP}</p>
          <button type="button" className="pf-btn pf-btn-quiet" onClick={startRemove}>Remove the authenticator app</button>
        </>
      )}

      {phase === "remove" && (
        <form onSubmit={confirmRemove} className="pf-form" noValidate>
          <p className="pf-warn">{needsIt
            ? "Without the app you will lose access to the admin and leader dashboards until you set it up again."
            : "Admins and Community Leaders lose access to their dashboards without the app. As a member, you can remove it."}</p>
          {needCode ? <CodeField id="pf-remove-code" code={code} setCode={setCode} error={error} />
            : error && <p className="pf-err" role="alert">{error}</p>}
          <div className="pf-auth-act">
            <button type="submit" className="pf-btn pf-btn-danger" disabled={busy}>{busy ? "Removing…" : "Remove the authenticator app"}</button>
            <button type="button" className="pf-btn pf-btn-quiet" onClick={() => { reset(); setPhase("verified"); }} disabled={busy}>Keep it</button>
          </div>
        </form>
      )}

      {phase !== "scan" && phase !== "remove" && error && <p className="pf-err" role="alert">{error}</p>}
      <p className="pf-msg pf-msg-ok" role="status" aria-live="polite">{done ?? ""}</p>
    </section>
  );
}
