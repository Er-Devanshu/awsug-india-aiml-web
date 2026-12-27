"use client";
/* Leave the community: a quiet card at the end. The confirm form is copied from components/dashboard/DeleteAccount.tsx
   (same action, same "type your username" rule, same wording) and only opens when asked for. Inert in the preview. */
import { useActionState, useState } from "react";
import { deleteAccount, type FormState } from "@/app/dashboard/profile/actions";
import { deleteConfirmed, deleteWord } from "@/lib/profile";

export function LeaveSection({ username, preview = false }: { username: string | null; preview?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteAccount, {});
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const word = deleteWord(username);
  const ready = !preview && deleteConfirmed(typed, username);

  return (
    <section id="pf-leave" className="pf-card pf-leave" aria-labelledby="pf-leave-h">
      <h2 id="pf-leave-h" className="pf-h2">Leave the community</h2>
      <p className="pf-sub">You can delete your account on this website at any time. It deletes your profile, your points and your course progress, and can&apos;t be undone. This doesn&apos;t remove you from our Meetup group: you can leave that on Meetup.</p>
      {!open ? (
        <button type="button" className="pf-btn pf-btn-quiet" aria-expanded="false" aria-controls="pf-leave-form" onClick={() => setOpen(true)}>
          Delete my account
        </button>
      ) : (
        <form id="pf-leave-form" action={action} className="pf-form" onSubmit={(e) => { if (preview || !ready) e.preventDefault(); }}>
          <p className="pf-text">This removes your account on this website and everything on your profile: your name, username, details, photo and notifications. Your Meetup membership stays as it is. You will be signed out straight away. This can&apos;t be undone.</p>
          <div className="pf-field">
            <label htmlFor="pf-del">To confirm, type <strong className="pf-mono">{word}</strong></label>
            <input id="pf-del" name="confirm" value={typed} onChange={(e) => setTyped(e.target.value)} disabled={preview}
              autoComplete="off" autoCapitalize="none" spellCheck={false} />
            {preview && <p className="pf-hint">Accounts can&apos;t be deleted in the preview.</p>}
          </div>
          <div className="pf-auth-act">
            <button type="submit" className="pf-btn pf-btn-danger" disabled={!ready || pending} aria-disabled={!ready || pending}>
              {pending ? "Deleting…" : "Delete my account"}
            </button>
            <button type="button" className="pf-btn pf-btn-quiet" onClick={() => { setOpen(false); setTyped(""); }} disabled={pending}>Keep my account</button>
          </div>
          {state.error && <p className="pf-err" role="alert">{state.error}</p>}
        </form>
      )}
    </section>
  );
}
