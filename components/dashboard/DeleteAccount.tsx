"use client";
/* Delete account: the person types their username (or "delete") before the button works. */
import { useActionState, useState } from "react";
import { deleteAccount, type FormState } from "@/app/dashboard/profile/actions";
import { deleteConfirmed, deleteWord } from "@/lib/profile";

export function DeleteAccount({ username }: { username: string | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(deleteAccount, {});
  const [typed, setTyped] = useState("");
  const word = deleteWord(username);
  const ready = deleteConfirmed(typed, username);

  return (
    <section className="db-card db-danger" aria-labelledby="db-del-h">
      <h2 id="db-del-h">Delete your account</h2>
      <p className="db-text">This removes your account and everything on your profile: your name, username, details, photo and notifications. You will be signed out straight away. This can&apos;t be undone.</p>
      <form action={action} className="db-form">
        <div className="au-field db-field">
          <label htmlFor="db-del">To confirm, type <strong className="db-mono">{word}</strong></label>
          <input id="db-del" name="confirm" value={typed} onChange={(e) => setTyped(e.target.value)}
            autoComplete="off" autoCapitalize="none" spellCheck={false} />
        </div>
        <div className="au-actions db-actions">
          <button type="submit" className="btn db-btn-danger" disabled={!ready || pending} aria-disabled={!ready || pending}>
            {pending ? "Deleting…" : "Delete my account"}
          </button>
        </div>
        {state.error && <p className="au-error db-error" role="alert">{state.error}</p>}
      </form>
    </section>
  );
}
