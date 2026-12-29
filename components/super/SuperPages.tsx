"use client";
/* The Super admin's page list: Website and Member area. Each row says the page's state in words and its last change.
   Only the Super admin switches pages, here. Turning a switch first opens a short confirmation (native <dialog>) that says what visitors or
   members will see; only "Switch on/off" there sends the change (app/super/actions.ts setPageLive). Closing the
   dialog puts focus back on the switch. Home is always on and a page that isn't built has no switch. In the sample
   preview nothing is sent. */
import { useActionState, useId, useOptimistic, useRef } from "react";
import { setPageLive } from "@/app/super/actions";
import type { ActionState } from "@/app/leaders/actions";
import { pageGroup, pageState, PAGE_STATE_TEXT, saDay, switchEffect, type SuperPage } from "@/lib/super-overview";

const PREVIEW_SAID: ActionState = { ok: true, message: "This is the sample preview, so nothing was saved." };

function PageRow({ p, preview }: { p: SuperPage; preview: boolean }) {
  const id = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const switchRef = useRef<HTMLInputElement>(null);
  const [shown, setShown] = useOptimistic(p.isVisible);
  const [state, action, pending] = useActionState<ActionState, FormData>(async (prev, form) => {
    setShown(form.get("visible") === "1");
    return preview ? PREVIEW_SAID : setPageLive(prev, form);
  }, null);
  const st = pageState(p);
  const hasSwitch = !p.alwaysOn && st !== "not_built";
  const next = !shown;

  return (
    <li className="sa-page">
      <form action={action} className="sa-page-row" onSubmit={() => dialogRef.current?.close()}>
        <span className="sa-page-name">
          <b id={`${id}-l`}>{p.label}</b>
          <span id={`${id}-s`} className={`sa-state sa-state-${p.alwaysOn ? "always" : st}`}>{p.alwaysOn ? "Always on" : PAGE_STATE_TEXT[st]}</span>
          {p.updatedAt && <small>Last changed {saDay(p.updatedAt)}</small>}
        </span>
        {hasSwitch && (
          <>
            <input type="hidden" name="slug" value={p.slug} />
            <input type="hidden" name="visible" value={next ? "1" : "0"} />
            <span className="ld-switch">
              <input ref={switchRef} type="checkbox" role="switch" checked={shown} disabled={pending}
                aria-labelledby={`${id}-l`} aria-describedby={`${id}-s`}
                onChange={() => dialogRef.current?.showModal()} />
              <i aria-hidden="true" />
              <em aria-hidden="true">{pending ? "Saving…" : shown ? "On" : "Off"}</em>
            </span>
            <dialog ref={dialogRef} className="ld-dialog" aria-labelledby={`${id}-dh`} aria-describedby={`${id}-dp`}
              onClose={() => switchRef.current?.focus()}>
              <h3 id={`${id}-dh`}>Switch {p.label} {next ? "on" : "off"}?</h3>
              <p id={`${id}-dp`}>{switchEffect(p, next)}</p>
              <div className="ld-dlg-actions">
                <button type="button" className="btn btn-ghost ld-btn" onClick={() => dialogRef.current?.close()}>Cancel</button>
                <button type="submit" className="btn btn-hero ld-btn" autoFocus>Switch {next ? "on" : "off"}</button>
              </div>
            </dialog>
          </>
        )}
      </form>
      {state && <p className={state.ok ? "sa-said" : "ld-error"} role={state.ok ? "status" : "alert"}>{state.ok ? state.message : `${p.label}: ${state.message}`}</p>}
    </li>
  );
}

function Group({ title, pages, preview }: { title: string; pages: SuperPage[]; preview: boolean }) {
  const hid = useId();
  return (
    <section className="ld-card sa-group" aria-labelledby={hid}>
      <header className="ld-head"><h2 id={hid}>{title}</h2></header>
      {pages.length
        ? <ul className="sa-pages">{pages.map((p) => <PageRow key={p.slug} p={p} preview={preview} />)}</ul>
        : <p className="ld-empty">No pages here yet.</p>}
    </section>
  );
}

export function SuperPages({ pages, preview = false }: { pages: SuperPage[]; preview?: boolean }) {
  const website = pages.filter((p) => pageGroup(p.slug) === "website");
  const member = pages.filter((p) => pageGroup(p.slug) === "member");
  return (
    <div className="sa-groups">
      <Group title="Website" pages={website} preview={preview} />
      <Group title="Member area" pages={member} preview={preview} />
    </div>
  );
}
