"use client";
/* Admin: announcements. A list (pinned first, then newest), a form for a new one, inline editing with a live
   preview of the card members will see, quick Publish/Hide and Pin/Unpin, and delete behind an inline confirmation.
   The server actions re-check the role and authenticator code; the database has the final say. */
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { deleteAnnouncement, saveAnnouncement, setAnnouncementFlag, type ContentResult } from "@/app/admin/content-actions";
import { checkAnnouncement, sortAnnouncements, type Announcement, type FieldErrors } from "@/lib/content";
import { Count, DeleteConfirm, FieldError, showDate, Switch } from "./ContentParts";
import { BODY_MAX, TITLE_MAX } from "./limits";

type Draft = { title: string; body: string; link: string; is_pinned: boolean; is_published: boolean };
const EMPTY: Draft = { title: "", body: "", link: "", is_pinned: false, is_published: false };

function linkLabel(link: string): { text: string; external: boolean } {
  if (link.startsWith("/")) return { text: "Find out more", external: false };
  try { return { text: `Find out more on ${new URL(link).hostname.replace(/^www\./, "")}`, external: true }; }
  catch { return { text: "Find out more", external: true }; }
}

/** The card as members see it on their announcements page. In the preview the link doesn't navigate. */
export function AnnouncementCard({ title, body, link, pinned, date, preview = false }: {
  title: string; body: string; link: string | null; pinned: boolean; date: string; preview?: boolean;
}) {
  const l = link ? linkLabel(link) : null;
  return (
    <article className="adc-card">
      {pinned && <p className="adc-tag">Pinned</p>}
      <h3 className="adc-card-title">{title || "Your title shows here"}</h3>
      {date && <p className="adc-card-date">{date}</p>}
      <p className="adc-card-body">{body || "Your announcement shows here."}</p>
      {l && link && (preview ? (
        <p className="adc-card-link"><span>{l.text}</span></p>
      ) : (
        <p className="adc-card-link">
          <a href={link} {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
            {l.text}{l.external && <span className="sr-only"> (opens in a new tab)</span>}
          </a>
        </p>
      ))}
    </article>
  );
}

function AnnouncementForm({ id, initial, onSaved, onCancel }: {
  id?: string; initial: Draft; onSaved: (message: string) => void; onCancel: () => void;
}) {
  const uid = useId();
  const [v, setV] = useState<Draft>(initial);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string>();
  const [pending, start] = useTransition();
  const titleRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => { titleRef.current?.focus(); }, []);

  const set = <K extends keyof Draft>(k: K, val: Draft[K]) => {
    setV((d) => ({ ...d, [k]: val }));
    if (fieldErrors[k]) setFieldErrors((f) => ({ ...f, [k]: undefined }));
  };
  const focusFirstError = (fe: FieldErrors) => {
    const first = (["title", "body", "link"] as const).find((k) => fe[k]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const fe = checkAnnouncement(v);
    setFieldErrors(fe);
    if (Object.keys(fe).length) { setError("Please check the highlighted fields."); focusFirstError(fe); return; }
    setError(undefined);
    start(async () => {
      let r: ContentResult;
      try { r = await saveAnnouncement({ ...v, ...(id ? { id } : {}) }); }
      catch { r = { error: "We couldn't reach the server. Please check your connection and try again." }; }
      if (r.ok) { onSaved(r.message ?? "Saved."); return; }
      setFieldErrors(r.fieldErrors ?? {});
      setError(r.error);
      if (r.fieldErrors) focusFirstError(r.fieldErrors);
    });
  }

  const err = (k: string) => fieldErrors[k];
  const desc = (k: string, extra: string) => [extra, err(k) ? `${uid}-${k}-e` : ""].filter(Boolean).join(" ");
  return (
    <form ref={formRef} className="adc-form" onSubmit={submit} noValidate aria-labelledby={`${uid}-h`}
      onKeyDown={(e) => { if (e.key === "Escape" && !pending) onCancel(); }}>
      <h3 id={`${uid}-h`} className="adc-form-h">{id ? "Edit announcement" : "New announcement"}</h3>
      <div className="adc-form-grid">
        <div className="adc-fields">
          <label className="adc-label" htmlFor={`${uid}-title`}>Title</label>
          <input ref={titleRef} id={`${uid}-title`} name="title" className="adc-input" value={v.title} maxLength={TITLE_MAX + 40}
            onChange={(e) => set("title", e.target.value)} aria-invalid={!!err("title")} aria-describedby={desc("title", `${uid}-title-c`)} />
          <Count id={`${uid}-title-c`} length={v.title.trim().length} max={TITLE_MAX} min={3} />
          <FieldError id={`${uid}-title-e`} text={err("title")} />

          <label className="adc-label" htmlFor={`${uid}-body`}>Announcement</label>
          <small id={`${uid}-body-h`} className="adc-hint">Plain text. Line breaks are kept.</small>
          <textarea id={`${uid}-body`} name="body" className="adc-input adc-textarea" rows={6} value={v.body}
            onChange={(e) => set("body", e.target.value)} aria-invalid={!!err("body")} aria-describedby={desc("body", `${uid}-body-h ${uid}-body-c`)} />
          <Count id={`${uid}-body-c`} length={v.body.trim().length} max={BODY_MAX} min={1} />
          <FieldError id={`${uid}-body-e`} text={err("body")} />

          <label className="adc-label" htmlFor={`${uid}-link`}>Link (optional)</label>
          <small id={`${uid}-link-h`} className="adc-hint">A full address starting with https://, or a page on this site such as /events.</small>
          <input id={`${uid}-link`} name="link" className="adc-input" inputMode="url" autoComplete="off" spellCheck={false} value={v.link}
            onChange={(e) => set("link", e.target.value)} aria-invalid={!!err("link")} aria-describedby={desc("link", `${uid}-link-h`)} />
          <FieldError id={`${uid}-link-e`} text={err("link")} />

          <Switch label="Pin to the top" hint="Pinned announcements stay above newer ones." checked={v.is_pinned} onChange={(x) => set("is_pinned", x)} disabled={pending} />
          <Switch label="Published" hint="Off keeps it as a draft that only the team can see." checked={v.is_published} onChange={(x) => set("is_published", x)} disabled={pending} />
        </div>

        <section className="adc-preview" aria-labelledby={`${uid}-p`}>
          <h4 id={`${uid}-p`} className="adc-preview-h">Preview</h4>
          <p className="adc-hint">{v.is_published ? "This is how members will see it." : "Draft: members won't see this until you publish it."}</p>
          <AnnouncementCard title={v.title.trim()} body={v.body.trim()} link={v.link.trim() || null} pinned={v.is_pinned}
            date={showDate(new Date().toISOString())} preview />
        </section>
      </div>

      {error && <p className="ld-error" role="alert">{error}</p>}
      <div className="adc-actions">
        <button type="button" className="btn btn-ghost ld-btn" onClick={onCancel} disabled={pending}>Cancel</button>
        <button type="submit" className="btn btn-hero ld-btn" disabled={pending} aria-disabled={pending}>
          {pending ? "Saving…" : v.is_published ? "Save and publish" : "Save draft"}
        </button>
      </div>
    </form>
  );
}

function AnnouncementRow({ a, editing, onEdit, onClosed, onStatus, onDeleted }: {
  a: Announcement; editing: boolean; onEdit: () => void; onClosed: (message?: string) => void;
  onStatus: (message: string) => void; onDeleted: (message: string) => void;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const [confirming, setConfirming] = useState(false);
  const editRef = useRef<HTMLButtonElement>(null);
  const delRef = useRef<HTMLButtonElement>(null);
  const wasEditing = useRef(editing);
  useEffect(() => { if (wasEditing.current && !editing) editRef.current?.focus(); wasEditing.current = editing; }, [editing]);

  const run = (fn: () => Promise<ContentResult>, after?: (r: ContentResult) => void) => {
    setError(undefined);
    start(async () => {
      let r: ContentResult;
      try { r = await fn(); } catch { r = { error: "We couldn't reach the server. Please check your connection and try again." }; }
      if (r.error) setError(r.error);
      else if (r.message) onStatus(r.message);
      after?.(r);
    });
  };

  if (editing) {
    return (
      <li className="adc-row adc-row-editing">
        <AnnouncementForm id={a.id} initial={{ title: a.title, body: a.body, link: a.link ?? "", is_pinned: a.is_pinned, is_published: a.is_published }}
          onSaved={(m) => onClosed(m)} onCancel={() => onClosed()} />
      </li>
    );
  }

  const date = a.is_published ? `Published ${showDate(a.published_at ?? a.created_at)}` : `Draft, written ${showDate(a.created_at)}`;
  return (
    <li className="adc-row">
      <div className="adc-row-main">
        <p className="adc-badges">
          {a.is_pinned && <span className="adc-badge adc-badge-pin">Pinned</span>}
          <span className={`adc-badge ${a.is_published ? "adc-badge-live" : "adc-badge-draft"}`}>{a.is_published ? "Published" : "Draft"}</span>
        </p>
        <h3 className="adc-row-title">{a.title}</h3>
        <p className="adc-row-meta">{date}</p>
        <p className="adc-row-body">{a.body}</p>
      </div>
      {confirming ? (
        <DeleteConfirm what="announcement" pending={pending} error={error}
          onCancel={() => { setConfirming(false); setError(undefined); requestAnimationFrame(() => delRef.current?.focus()); }}
          onYes={() => run(() => deleteAnnouncement(a.id), (r) => { if (r.ok) onDeleted(r.message ?? "Deleted."); })} />
      ) : (
        <>
          <div className="adc-row-actions">
            <button ref={editRef} type="button" className="btn btn-ghost ld-btn" onClick={onEdit} disabled={pending}>
              Edit<span className="sr-only"> {a.title}</span>
            </button>
            <button type="button" className="btn btn-ghost ld-btn" disabled={pending}
              onClick={() => run(() => setAnnouncementFlag(a.id, "is_published", !a.is_published))}>
              {a.is_published ? "Hide" : "Publish"}<span className="sr-only"> {a.title}</span>
            </button>
            <button type="button" className="btn btn-ghost ld-btn" disabled={pending}
              onClick={() => run(() => setAnnouncementFlag(a.id, "is_pinned", !a.is_pinned))}>
              {a.is_pinned ? "Unpin" : "Pin"}<span className="sr-only"> {a.title}</span>
            </button>
            <button ref={delRef} type="button" className="btn btn-ghost ld-btn ld-danger" disabled={pending}
              onClick={() => { setError(undefined); setConfirming(true); }}>
              Delete<span className="sr-only"> {a.title}</span>
            </button>
          </div>
          {pending && <p className="adc-row-meta" aria-hidden="true">Saving…</p>}
          {error && <p className="ld-error" role="alert">{error}</p>}
        </>
      )}
    </li>
  );
}

export function AnnouncementsAdmin({ items }: { items: Announcement[] | null }) {
  const [open, setOpen] = useState<string | null>(null); // "new" or an announcement id
  const [status, setStatus] = useState("");
  const newRef = useRef<HTMLButtonElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const list = items ? sortAnnouncements(items) : [];

  const closeNew = (message?: string) => {
    setOpen(null);
    if (message) setStatus(message);
    requestAnimationFrame(() => newRef.current?.focus());
  };

  return (
    <section className="ld-card adc" aria-labelledby="adc-ann-h">
      <header className="ld-head">
        <h2 id="adc-ann-h" ref={headRef} tabIndex={-1}>Announcements</h2>
        {open !== "new" && (
          <button ref={newRef} type="button" className="btn btn-hero ld-btn" onClick={() => setOpen("new")} disabled={items === null}>
            New announcement
          </button>
        )}
      </header>
      <p className="ld-sub">Members see published announcements on their Announcements page, pinned ones first. Drafts stay with the team.</p>
      <p className="sr-only" role="status" aria-live="polite">{status}</p>
      {status && <p className="ld-ok adc-status" aria-hidden="true">{status}</p>}

      {open === "new" && <AnnouncementForm initial={EMPTY} onSaved={(m) => closeNew(m)} onCancel={() => closeNew()} />}

      {items === null ? (
        <p className="ld-empty" role="alert">We couldn&apos;t load the announcements just now. Please refresh to try again.</p>
      ) : list.length === 0 ? (
        open !== "new" && <p className="ld-empty">No announcements yet. Write the first one and publish it when it&apos;s ready.</p>
      ) : (
        <ul className="adc-list">
          {list.map((a) => (
            <AnnouncementRow key={a.id} a={a} editing={open === a.id}
              onEdit={() => { setStatus(""); setOpen(a.id); }}
              onClosed={(m) => { setOpen(null); if (m) setStatus(m); }}
              onStatus={setStatus}
              onDeleted={(m) => { setStatus(m); requestAnimationFrame(() => headRef.current?.focus()); }} />
          ))}
        </ul>
      )}
    </section>
  );
}
