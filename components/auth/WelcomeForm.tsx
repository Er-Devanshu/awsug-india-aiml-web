"use client";
/* The first-visit form: full name, username, the two agreements and the optional news and offers box.
   The username hint updates as people type; the server checks everything again on save. */
import { AuthMark } from "./AuthMark";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { completeWelcome, type WelcomeState } from "@/app/welcome/actions";
import { createClient } from "@/lib/supabase/client";
import { normaliseUsername, usernameProblem, USERNAME_RULE } from "@/lib/welcome";

type Check = { state: "idle" | "checking" | "free" | "taken" | "invalid" | "unknown"; text: string };
const INITIAL: WelcomeState = { error: null, fields: {} };

/** Asks the database whether a username is free, about 400 ms after typing stops. */
function useUsernameCheck(value: string, current: string): Check {
  const [check, setCheck] = useState<Check>({ state: "idle", text: "" });
  const seq = useRef(0);
  useEffect(() => {
    const u = normaliseUsername(value);
    const id = ++seq.current;
    if (!u) { setCheck({ state: "idle", text: "" }); return; }
    const problem = usernameProblem(u);
    if (problem) { setCheck({ state: "invalid", text: problem }); return; }
    if (current && u === current) { setCheck({ state: "free", text: "That's your username already." }); return; }
    setCheck({ state: "checking", text: "Checking…" });
    const t = setTimeout(async () => {
      const { data, error } = await createClient().rpc("is_username_available", { p_username: u });
      if (id !== seq.current) return;
      if (error || typeof data !== "boolean") setCheck({ state: "unknown", text: "We couldn't check just now. We'll check again when you save." });
      else setCheck(data ? { state: "free", text: `${u} is free.` } : { state: "taken", text: `${u} is taken. Please try another.` });
    }, 400);
    return () => clearTimeout(t);
  }, [value, current]);
  return check;
}

export function WelcomeForm({ fullName, username }: { fullName: string; username: string }) {
  const [state, formAction, pending] = useActionState(completeWelcome, INITIAL);
  const [name, setName] = useState(fullName);
  const [user, setUser] = useState(username);
  // Controlled, because React clears uncontrolled fields after each submit and a mistake shouldn't wipe answers.
  const [coc, setCoc] = useState(false);
  const [privacy, setPrivacy] = useState(false);
  const [promo, setPromo] = useState(false);
  const check = useUsernameCheck(user, username);
  const f = state.fields;
  const userError = f.username ?? (check.state === "invalid" || check.state === "taken" ? check.text : null);

  return (
    <form action={formAction} className="lg-card au-welcome wl-card" noValidate>
      <AuthMark steps={3} done={[name.trim() !== "", check.state === "free" || (user !== "" && user === username), coc && privacy].filter(Boolean).length} />
      {state.error && <p className="au-error" role="alert">{state.error}</p>}

      <div className="au-field">
        <label htmlFor="au-name">Full name</label>
        <input id="au-name" name="fullName" autoComplete="name" required maxLength={100} value={name} onChange={(e) => setName(e.target.value)}
          aria-invalid={!!f.fullName} aria-describedby={f.fullName ? "au-name-err" : undefined} />
        {f.fullName && <p id="au-name-err" className="au-error">{f.fullName}</p>}
      </div>

      <div className="au-field">
        <label htmlFor="au-user">Username</label>
        <p id="au-user-rule" className="au-muted au-small">{USERNAME_RULE} Shown on rankings and the streak board, if you choose to appear.</p>
        <input id="au-user" name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={20}
          value={user} onChange={(e) => setUser(e.target.value.toLowerCase())}
          aria-invalid={!!userError} aria-describedby={`au-user-rule au-user-live${f.username ? " au-user-err" : ""}`} />
        <p id="au-user-live" aria-live="polite" className={check.state === "free" ? "au-ok au-small" : userError && !f.username ? "au-error au-small" : "au-muted au-small"}>
          {f.username ? "" : check.text}
        </p>
        {f.username && <p id="au-user-err" className="au-error">{f.username}</p>}
      </div>

      <fieldset className="au-field au-choice" aria-describedby={f.consent ? "au-consent-err" : undefined}>
        <legend>Our rules</legend>
        <label className="au-tick"><input type="checkbox" name="acceptCoc" required checked={coc} onChange={(e) => setCoc(e.target.checked)} aria-invalid={!!f.consent && !coc} /> <span>I agree to the <Link href="/code-of-conduct" target="_blank" rel="noopener">Code of Conduct<span className="sr-only"> (opens in a new tab)</span></Link></span></label>
        <label className="au-tick"><input type="checkbox" name="acceptPrivacy" required checked={privacy} onChange={(e) => setPrivacy(e.target.checked)} aria-invalid={!!f.consent && !privacy} /> <span>I have read the <Link href="/privacy" target="_blank" rel="noopener">Privacy notice<span className="sr-only"> (opens in a new tab)</span></Link></span></label>
        {f.consent && <p id="au-consent-err" className="au-error">{f.consent}</p>}
      </fieldset>

      <fieldset className="au-field au-choice au-optional">
        <legend>News and offers <span className="au-muted">(optional)</span></legend>
        <label className="au-tick"><input type="checkbox" name="promo" checked={promo} onChange={(e) => setPromo(e.target.checked)} /> <span>Email me about events, news and offers. I can change this at any time.</span></label>
      </fieldset>

      <div className="au-actions">
        <button type="submit" className="btn wl-submit" disabled={pending}>{pending ? "Saving…" : "Finish and go to my dashboard"}</button>
      </div>
    </form>
  );
}
