"use client";
/* News and offers: the member's own yes to promotional emails. Off unless they turn it on. */
import { useActionState, useRef } from "react";
import { setPromoOptIn, type FormState } from "@/app/dashboard/profile/actions";

export function PromoSwitch({ on }: { on: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(setPromoOptIn, {});
  const form = useRef<HTMLFormElement>(null);
  return (
    <section className="db-card" aria-labelledby="db-promo-h">
      <h2 id="db-promo-h">News and offers</h2>
      <form ref={form} action={action}>
        <label className="db-switch">
          <input type="checkbox" role="switch" name="promo_opt_in" defaultChecked={on} disabled={pending}
            onChange={() => form.current?.requestSubmit()} aria-describedby="db-promo-hint" />
          <i aria-hidden="true" />
          <span>Email me about events, quizzes, challenges and offers</span>
        </label>
        <p id="db-promo-hint" className="db-hint">You can turn this off whenever you like.</p>
        <noscript><button type="submit" className="btn btn-ghost">Save</button></noscript>
      </form>
      {state.error && <p className="au-error db-error" role="alert">{state.error}</p>}
      {state.ok && <p className="au-ok db-ok" role="status">{state.ok}</p>}
    </section>
  );
}
