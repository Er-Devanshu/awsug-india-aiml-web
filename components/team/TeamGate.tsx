"use client";
/* The authenticator screen admins, Community Leaders and Super admins see before /admin or /leaders open.
   With no app set up it walks through set-up inline (same Supabase calls as components/profile/SecuritySection.tsx);
   with an app set up it asks for a fresh code, which /admin and /leaders need every 12 hours. On success the page
   refreshes and the server shows the real area. With `preview` it shows one step with sample content and calls nothing. */
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { friendlyError } from "@/lib/auth-errors";
import "@/app/styles/team-gate.css";

type Area = "admin" | "leaders" | "super";
type Phase = "loading" | "setup" | "scan" | "code";
type Enrol = { id: string; qr: string; secret: string };

const BAD_CODE = "That code didn't work. Codes change every 30 seconds, so please try the newest one.";
const NEED_CODE = "Please enter the 6-digit code from your app.";
const SAMPLE_KEY = "SAMPLEKEY234ABCDEF";

const OPENS: Record<Area, string[]> = {
  admin: ["Members and their details", "Announcements and learnings"],
  leaders: ["Members and their details", "Announcements and learnings", "Roles", "Activity log"],
  super: ["Switching website and member pages on or off", "Members and roles", "Announcements and learnings", "Activity log"],
};

const STEPS = [
  "Install an app such as Google Authenticator or Microsoft Authenticator",
  "Scan the code or type the key",
  "Enter the 6-digit code",
];

function Shield() {
  return (
    <div className="tg-icon" aria-hidden="true">
      <svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M24 5 9 11v11c0 9.5 6.4 17.6 15 21 8.6-3.4 15-11.5 15-21V11L24 5Z" />
        <rect x="17" y="22" width="14" height="11" rx="2.5" />
        <path d="M19.5 22v-3a4.5 4.5 0 0 1 9 0v3" />
      </svg>
    </div>
  );
}

function CodeField({ id, code, setCode, error }: { id: string; code: string; setCode: (v: string) => void; error: string | null }) {
  return (
    <div className="tg-field">
      <label htmlFor={id}>6-digit code from your app</label>
      <input id={id} className="tg-code" inputMode="numeric" autoComplete="one-time-code" maxLength={7}
        value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        onPaste={(e) => { e.preventDefault(); setCode(e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6)); }}
        aria-invalid={error ? true : undefined} aria-describedby={error ? `${id}-err` : undefined} />
      {error && <p id={`${id}-err`} className="tg-err" role="alert">{error}</p>}
    </div>
  );
}

export function TeamGate({ area, preview }: { area: Area; preview?: "setup" | "scan" | "code" }) {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>(preview ?? "loading");
  const [factorId, setFactorId] = useState<string | null>(null);
  const [enrol, setEnrol] = useState<Enrol | null>(preview === "scan" ? { id: "", qr: "", secret: SAMPLE_KEY } : null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (preview) return;
    let live = true;
    createClient().auth.mfa.listFactors().then(({ data, error: e }) => {
      if (!live) return;
      if (e) setError(friendlyError(e));
      const f = data?.totp?.find((x) => x.status === "verified");
      setFactorId(f?.id ?? null);
      setPhase(f ? "code" : "setup");
    }, (e: unknown) => { if (live) { setError(friendlyError(e)); setPhase("setup"); } });
    return () => { live = false; };
  }, [preview]);

  async function startSetup() {
    if (preview) return;
    setCode(""); setError(null); setBusy(true);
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
    if (preview) return;
    if (enrol) await createClient().auth.mfa.unenroll({ factorId: enrol.id }).catch(() => null);
    setEnrol(null); setCode(""); setError(null); setPhase("setup");
  }

  async function check(e: React.FormEvent, id: string | null | undefined) {
    e.preventDefault();
    if (preview || !id) return;
    if (!/^\d{6}$/.test(code)) { setError(NEED_CODE); return; }
    setBusy(true); setError(null);
    const supabase = createClient();
    const { data: ch, error: chErr } = await supabase.auth.mfa.challenge({ factorId: id });
    if (chErr || !ch) { setBusy(false); setError(friendlyError(chErr)); return; }
    const { error: vErr } = await supabase.auth.mfa.verify({ factorId: id, challengeId: ch.id, code });
    if (vErr) { setBusy(false); setError(BAD_CODE); setCode(""); return; }
    router.refresh();
  }

  async function copyKey() {
    if (!enrol || preview) return;
    try { await navigator.clipboard.writeText(enrol.secret); setCopied(true); } catch { setCopied(false); }
  }

  const wide = phase === "scan";

  return (
    <section className={wide ? "tg-card tg-card-wide" : "tg-card"} aria-labelledby="tg-h">
      <Shield />

      {phase === "loading" && (
        <>
          <h1 id="tg-h" className="tg-title">Checking your sign-in</h1>
          <p className="tg-text" role="status">This takes a moment.</p>
        </>
      )}

      {phase === "setup" && (
        <>
          <h1 id="tg-h" className="tg-title">Set up the authenticator app</h1>
          <p className="tg-text">Member details are private, so this area needs a second check. An authenticator app on your phone gives you a new 6-digit code every 30 seconds, and only you can see it.</p>
          <div className="tg-opens">
            <h2 className="tg-h2">What opens afterwards</h2>
            <ul>{OPENS[area].map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
          {error && <p className="tg-err" role="alert">{error}</p>}
          <button type="button" className="tg-btn" onClick={startSetup} disabled={busy}>{busy ? "Starting…" : "Start set-up"}</button>
        </>
      )}

      {phase === "scan" && enrol && (
        <>
          <h1 id="tg-h" className="tg-title">Set up the authenticator app</h1>
          <ol className="tg-steps">
            {STEPS.map((s, i) => (
              <li key={s} className={i === 0 ? "tg-step tg-step-done" : "tg-step"}><span className="tg-step-n" aria-hidden="true">{i + 1}</span><span>{s}</span></li>
            ))}
          </ol>
          <form className="tg-scan" onSubmit={(e) => check(e, enrol.id)} noValidate>
            <div className="tg-qr-col">
              {preview
                ? <div className="tg-qr tg-qr-sample">Sample: the QR code appears here</div>
                // eslint-disable-next-line @next/next/no-img-element
                : <img className="tg-qr" src={enrol.qr} alt="QR code for your authenticator app" width={200} height={200} />}
            </div>
            <div className="tg-form-col">
              <div className="tg-field">
                <span className="tg-label">Key, if you can&apos;t scan the code</span>
                <div className="tg-key">
                  <code>{enrol.secret}</code>
                  <button type="button" className="tg-btn tg-btn-quiet" onClick={copyKey}>Copy</button>
                </div>
                <p className="tg-hint" role="status">{copied ? "Key copied." : ""}</p>
              </div>
              <CodeField id="tg-setup-code" code={code} setCode={setCode} error={error} />
              <div className="tg-actions">
                <button type="submit" className="tg-btn" disabled={busy}>{busy ? "Checking…" : "Confirm"}</button>
                <button type="button" className="tg-btn tg-btn-quiet" onClick={cancelSetup} disabled={busy}>Cancel</button>
              </div>
            </div>
          </form>
          <p className="tg-note">Keep the key somewhere safe, so you can add this site again on a new phone.</p>
        </>
      )}

      {phase === "code" && (
        <>
          <h1 id="tg-h" className="tg-title">Enter your authenticator code</h1>
          <p className="tg-text">Admin and Leaders ask for a new code every 12 hours.</p>
          <form className="tg-form" onSubmit={(e) => check(e, factorId)} noValidate>
            <CodeField id="tg-code" code={code} setCode={setCode} error={error} />
            <button type="submit" className="tg-btn" disabled={busy}>{busy ? "Checking…" : "Confirm"}</button>
          </form>
        </>
      )}
    </section>
  );
}
