"use client";
/* Rankings: whether the person's name may appear on public rankings. */
import { useActionState, useRef } from "react";
import { setShowOnRanking, type FormState } from "@/app/dashboard/profile/actions";

export function RankingSwitch({ show }: { show: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(setShowOnRanking, {});
  const form = useRef<HTMLFormElement>(null);

  return (
    <section className="db-card" aria-labelledby="db-rank-h">
      <h2 id="db-rank-h">Rankings</h2>
      <form ref={form} action={action}>
        <label className="db-switch">
          <input type="checkbox" role="switch" name="show_on_ranking" defaultChecked={show} disabled={pending}
            onChange={() => form.current?.requestSubmit()} aria-describedby="db-rank-hint" />
          <i aria-hidden="true" />
          <span>Show my name on public rankings</span>
        </label>
        <p id="db-rank-hint" className="db-hint">When this is off, you still see your own progress, but others won&apos;t see you on rankings.</p>
        <noscript><button type="submit" className="btn btn-ghost">Save</button></noscript>
      </form>
      {state.error && <p className="au-error db-error" role="alert">{state.error}</p>}
      {state.ok && <p className="au-ok db-ok" role="status">{state.ok}</p>}
    </section>
  );
}
