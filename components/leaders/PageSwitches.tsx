"use client";
/* On/off switches for the site's pages. Each switch submits a small form to the server action; the database
   refuses pages that are always on or not ready, and the switch shows the new state while it saves. */
import { useActionState, useId, useOptimistic, useRef } from "react";
import { setPageVisibility, type ActionState } from "@/app/leaders/actions";
import type { PageSwitch } from "@/lib/leaders";

function PageRow({ p }: { p: PageSwitch }) {
  const id = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [shown, setShown] = useOptimistic(p.visible);
  const [state, action, pending] = useActionState<ActionState, FormData>(async (prev, form) => {
    setShown(form.get("visible") === "1");
    return setPageVisibility(prev, form);
  }, null);
  const locked = p.alwaysOn || !p.ready;
  const note = p.alwaysOn ? "Always on" : !p.ready ? "Not ready yet" : null;

  return (
    <li>
      <form ref={formRef} action={action} className="ld-page-row">
        <span className="ld-page-name">
          <span id={`${id}-l`}>{p.label}</span>
          {note && <small id={`${id}-n`}>{note}</small>}
        </span>
        <input type="hidden" name="slug" value={p.slug} />
        <input type="hidden" name="visible" value={p.visible ? "0" : "1"} />
        <span className="ld-switch">
          <input type="checkbox" role="switch" checked={p.alwaysOn || shown} disabled={locked || pending}
            aria-labelledby={`${id}-l`} aria-describedby={note ? `${id}-n` : undefined}
            onChange={() => formRef.current?.requestSubmit()} />
          <i aria-hidden="true" />
          <em aria-hidden="true">{pending ? "Saving…" : p.alwaysOn || shown ? "On" : "Off"}</em>
        </span>
      </form>
      {state && !state.ok && <p className="ld-error" role="alert">{p.label}: {state.message}</p>}
    </li>
  );
}

export function PageSwitches({ pages }: { pages: PageSwitch[] | null }) {
  return (
    <section className="ld-card" aria-labelledby="ld-pages-h">
      <header className="ld-head"><h2 id="ld-pages-h">Pages</h2></header>
      <p className="ld-sub">A page that is off is hidden from the menu and from direct visits.</p>
      {pages === null ? (
        <p className="ld-empty" role="alert">We couldn&apos;t load the pages just now. Please refresh to try again.</p>
      ) : pages.length ? (
        <ul className="ld-pages">{pages.map((p) => <PageRow key={p.slug} p={p} />)}</ul>
      ) : (
        <p className="ld-empty">No pages are set up yet.</p>
      )}
    </section>
  );
}
