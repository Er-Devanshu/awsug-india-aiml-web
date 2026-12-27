"use client";
/* Photo: shows the picture from the sign-in account, with a way to remove it. */
import { useActionState } from "react";
import { removePhoto, type FormState } from "@/app/dashboard/profile/actions";

export function PhotoSection({ avatarUrl, fullName }: { avatarUrl: string | null; fullName: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(removePhoto, {});
  return (
    <section className="db-card" aria-labelledby="db-photo-h">
      <h2 id="db-photo-h">Photo</h2>
      {avatarUrl ? (
        <div className="db-photo">
          {/* A plain img: photos come from different sign-in providers, so their hosts vary. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={avatarUrl} alt={fullName} width={96} height={96} referrerPolicy="no-referrer" />
          <div>
            <p className="db-text">This photo came from the account you sign in with.</p>
            <form action={action}>
              <button type="submit" className="btn btn-ghost" disabled={pending}>{pending ? "Removing…" : "Remove photo"}</button>
            </form>
          </div>
        </div>
      ) : (
        <p className="db-text">You have no photo. We only use a photo that comes from the account you sign in with.</p>
      )}
      {state.error && <p className="au-error db-error" role="alert">{state.error}</p>}
      {state.ok && <p className="au-ok db-ok" role="status">{state.ok}</p>}
    </section>
  );
}
