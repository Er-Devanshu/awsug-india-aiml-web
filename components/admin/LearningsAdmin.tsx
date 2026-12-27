"use client";
/* Admin: learning picks (courses and guides on AWS sites). A list in the order members see it, with Up and Down
   buttons to reorder, a form with a live preview card, quick Publish/Hide, and delete behind an inline confirmation. */
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { deleteLearning, moveLearning, saveLearning, setLearningPublished, type ContentResult } from "@/app/admin/content-actions";
import { checkLearning, LEARNING_HOSTS, LEVEL_LABEL, LEVELS, type FieldErrors, type LearningItem, type LearningLevel } from "@/lib/content";
import { Count, DeleteConfirm, FieldError, Switch } from "./ContentParts";
import { LEARNING_TITLE_MAX, SUMMARY_MAX, TOPIC_MAX } from "./limits";

type Draft = { title: string; summary: string; url: string; topic: string; level: string; is_published: boolean };
const EMPTY: Draft = { title: "", summary: "", url: "", topic: "", level: "", is_published: false };
const OFFLINE = "We couldn't reach the server. Please check your connection and try again.";

const hostOf = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };

/** The pick as members see it on their Learnings page. In the preview the link doesn't navigate. */
export function LearningCard({ title, summary, url, topic, level, preview = false }: {
  title: string; summary: string | null; url: string; topic: string | null; level: LearningLevel | null; preview?: boolean;
}) {
  const host = hostOf(url);
  const meta = [topic, level ? LEVEL_LABEL[level] : null].filter(Boolean).join(" · ");
  return (
    <article className="adc-card">
      <h3 className="adc-card-title">{title || "Your title shows here"}</h3>
      {meta && <p className="adc-card-date">{meta}</p>}
      {summary && <p className="adc-card-body">{summary}</p>}
      {host && (preview ? (
        <p className="adc-card-link"><span>Open on {host}</span></p>
      ) : (
        <p className="adc-card-link">
          <a href={url} target="_blank" rel="noopener noreferrer">Open on {host}<span className="sr-only"> (opens in a new tab)</span></a>
        </p>
      ))}
    </article>
  );
}

function LearningForm({ id, initial, topics, onSaved, onCancel }: {
  id?: string; initial: Draft; topics: string[]; onSaved: (message: string) => void; onCancel: () => void;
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
  const check = (d: Draft): FieldErrors => {
    const fe = checkLearning(d);
    if (d.summary.trim().length > SUMMARY_MAX) fe.summary = `Keep the summary to ${SUMMARY_MAX} characters or fewer.`;
    if (d.topic.trim().length > TOPIC_MAX) fe.topic = `Keep the topic to ${TOPIC_MAX} characters or fewer.`;
    return fe;
  };
  const focusFirstError = (fe: FieldErrors) => {
    const first = (["title", "summary", "url", "topic", "level"] as const).find((k) => fe[k]);
    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const fe = check(v);
    setFieldErrors(fe);
    if (Object.keys(fe).length) { setError("Please check the highlighted fields."); focusFirstError(fe); return; }
    setError(undefined);
    start(async () => {
      let r: ContentResult;
      try { r = await saveLearning({ ...v, ...(id ? { id } : {}) }); } catch { r = { error: OFFLINE }; }
      if (r.ok) { onSaved(r.message ?? "Saved."); return; }
      setFieldErrors(r.fieldErrors ?? {});
      setError(r.error);
      if (r.fieldErrors) focusFirstError(r.fieldErrors);
    });
  }

  const err = (k: string) => fieldErrors[k];
  const desc = (k: string, extra: string) => [extra, err(k) ? `${uid}-${k}-e` : ""].filter(Boolean).join(" ");
  const level = (LEVELS as string[]).includes(v.level) ? (v.level as LearningLevel) : null;
  return (
    <form ref={formRef} className="adc-form" onSubmit={submit} noValidate aria-labelledby={`${uid}-h`}
      onKeyDown={(e) => { if (e.key === "Escape" && !pending) onCancel(); }}>
      <h3 id={`${uid}-h`} className="adc-form-h">{id ? "Edit learning pick" : "New learning pick"}</h3>
      <div className="adc-form-grid">
        <div className="adc-fields">
          <label className="adc-label" htmlFor={`${uid}-title`}>Title</label>
          <input ref={titleRef} id={`${uid}-title`} name="title" className="adc-input" value={v.title}
            onChange={(e) => set("title", e.target.value)} aria-invalid={!!err("title")} aria-describedby={desc("title", `${uid}-title-c`)} />
          <Count id={`${uid}-title-c`} length={v.title.trim().length} max={LEARNING_TITLE_MAX} min={3} />
          <FieldError id={`${uid}-title-e`} text={err("title")} />

          <label className="adc-label" htmlFor={`${uid}-summary`}>Summary (optional)</label>
          <small id={`${uid}-summary-h`} className="adc-hint">One or two sentences on what members will learn.</small>
          <textarea id={`${uid}-summary`} name="summary" className="adc-input adc-textarea" rows={3} value={v.summary}
            onChange={(e) => set("summary", e.target.value)} aria-invalid={!!err("summary")} aria-describedby={desc("summary", `${uid}-summary-h ${uid}-summary-c`)} />
          <Count id={`${uid}-summary-c`} length={v.summary.trim().length} max={SUMMARY_MAX} />
          <FieldError id={`${uid}-summary-e`} text={err("summary")} />

          <label className="adc-label" htmlFor={`${uid}-url`}>Link</label>
          <small id={`${uid}-url-h`} className="adc-hint">An https:// address on one of these sites: {LEARNING_HOSTS.join(", ")}.</small>
          <input id={`${uid}-url`} name="url" className="adc-input" inputMode="url" autoComplete="off" spellCheck={false} value={v.url}
            onChange={(e) => set("url", e.target.value)} aria-invalid={!!err("url")} aria-describedby={desc("url", `${uid}-url-h`)} />
          <FieldError id={`${uid}-url-e`} text={err("url")} />

          <label className="adc-label" htmlFor={`${uid}-topic`}>Topic (optional)</label>
          <small id={`${uid}-topic-h`} className="adc-hint">Type your own or pick a suggestion.</small>
          <input id={`${uid}-topic`} name="topic" className="adc-input" list={`${uid}-topics`} autoComplete="off" value={v.topic}
            onChange={(e) => set("topic", e.target.value)} aria-invalid={!!err("topic")} aria-describedby={desc("topic", `${uid}-topic-h`)} />
          <datalist id={`${uid}-topics`}>{topics.map((t) => <option key={t} value={t} />)}</datalist>
          <FieldError id={`${uid}-topic-e`} text={err("topic")} />

          <label className="adc-label" htmlFor={`${uid}-level`}>Level (optional)</label>
          <select id={`${uid}-level`} name="level" className="adc-input" value={v.level}
            onChange={(e) => set("level", e.target.value)} aria-invalid={!!err("level")} aria-describedby={err("level") ? `${uid}-level-e` : undefined}>
            <option value="">No level</option>
            {LEVELS.map((l) => <option key={l} value={l}>{LEVEL_LABEL[l]}</option>)}
          </select>
          <FieldError id={`${uid}-level-e`} text={err("level")} />

          <Switch label="Published" hint="Off keeps it as a draft that only the team can see." checked={v.is_published} onChange={(x) => set("is_published", x)} disabled={pending} />
        </div>

        <section className="adc-preview" aria-labelledby={`${uid}-p`}>
          <h4 id={`${uid}-p`} className="adc-preview-h">Preview</h4>
          <p className="adc-hint">{v.is_published ? "This is how members will see it." : "Draft: members won't see this until you publish it."}</p>
          <LearningCard title={v.title.trim()} summary={v.summary.trim() || null} url={v.url.trim()} topic={v.topic.trim() || null} level={level} preview />
        </section>
      </div>

      {error && <p className="ld-error" role="alert">{error}</p>}
      <div className="adc-actions">
        <button type="button" className="btn btn-ghost ld-btn" onClick={onCancel} disabled={pending}>Cancel</button>
        <button type="submit" className="btn btn-hero ld-btn" disabled={pending}>
          {pending ? "Saving…" : v.is_published ? "Save and publish" : "Save draft"}
        </button>
      </div>
    </form>
  );
}

function LearningRow({ item, index, count, editing, topics, onEdit, onClosed, onStatus, onDeleted, onMoved }: {
  item: LearningItem; index: number; count: number; editing: boolean; topics: string[];
  onEdit: () => void; onClosed: (message?: string) => void; onStatus: (message: string) => void;
  onDeleted: (message: string) => void; onMoved: (id: string, dir: "up" | "down") => void;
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
      try { r = await fn(); } catch { r = { error: OFFLINE }; }
      if (r.error) setError(r.error);
      else if (r.message) onStatus(r.message);
      after?.(r);
    });
  };

  if (editing) {
    return (
      <li className="adc-row adc-row-editing">
        <LearningForm id={item.id} topics={topics}
          initial={{ title: item.title, summary: item.summary ?? "", url: item.url, topic: item.topic ?? "", level: item.level ?? "", is_published: item.is_published }}
          onSaved={(m) => onClosed(m)} onCancel={() => onClosed()} />
      </li>
    );
  }

  const meta = [item.topic, item.level ? LEVEL_LABEL[item.level] : null, hostOf(item.url)].filter(Boolean).join(" · ");
  return (
    <li className="adc-row">
      <div className="adc-row-order">
        <span className="adc-pos" aria-hidden="true">{index + 1}</span>
        <button id={`adc-up-${item.id}`} type="button" className="adc-move" disabled={pending || index === 0}
          onClick={() => run(() => moveLearning(item.id, "up"), (r) => { if (r.ok) onMoved(item.id, "up"); })}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span className="sr-only">Move {item.title} up</span>
        </button>
        <button id={`adc-down-${item.id}`} type="button" className="adc-move" disabled={pending || index === count - 1}
          onClick={() => run(() => moveLearning(item.id, "down"), (r) => { if (r.ok) onMoved(item.id, "down"); })}>
          <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span className="sr-only">Move {item.title} down</span>
        </button>
      </div>
      <div className="adc-row-main">
        <p className="adc-badges">
          <span className={`adc-badge ${item.is_published ? "adc-badge-live" : "adc-badge-draft"}`}>{item.is_published ? "Published" : "Draft"}</span>
        </p>
        <h3 className="adc-row-title">{item.title}</h3>
        {meta && <p className="adc-row-meta">{meta}</p>}
        {item.summary && <p className="adc-row-body">{item.summary}</p>}
      </div>
      {confirming ? (
        <DeleteConfirm what="learning pick" pending={pending} error={error}
          onCancel={() => { setConfirming(false); setError(undefined); requestAnimationFrame(() => delRef.current?.focus()); }}
          onYes={() => run(() => deleteLearning(item.id), (r) => { if (r.ok) onDeleted(r.message ?? "Deleted."); })} />
      ) : (
        <>
          <div className="adc-row-actions">
            <button ref={editRef} type="button" className="btn btn-ghost ld-btn" onClick={onEdit} disabled={pending}>
              Edit<span className="sr-only"> {item.title}</span>
            </button>
            <button type="button" className="btn btn-ghost ld-btn" disabled={pending}
              onClick={() => run(() => setLearningPublished(item.id, !item.is_published))}>
              {item.is_published ? "Hide" : "Publish"}<span className="sr-only"> {item.title}</span>
            </button>
            <button ref={delRef} type="button" className="btn btn-ghost ld-btn ld-danger" disabled={pending}
              onClick={() => { setError(undefined); setConfirming(true); }}>
              Delete<span className="sr-only"> {item.title}</span>
            </button>
          </div>
          {error && <p className="ld-error" role="alert">{error}</p>}
        </>
      )}
    </li>
  );
}

export function LearningsAdmin({ items, topicSuggestions }: { items: LearningItem[] | null; topicSuggestions: string[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [refocus, setRefocus] = useState<{ id: string; dir: "up" | "down" } | null>(null);
  const newRef = useRef<HTMLButtonElement>(null);
  const headRef = useRef<HTMLHeadingElement>(null);
  const list = items ? [...items].sort((a, b) => a.sort_order - b.sort_order || a.title.localeCompare(b.title)) : [];
  const topics = [...new Set([...topicSuggestions, ...list.map((l) => l.topic ?? "").filter(Boolean)])];

  /* After a move, keep focus on the same button; if it's now disabled (first or last), use the other one. */
  useEffect(() => {
    if (!refocus) return;
    const same = document.getElementById(`adc-${refocus.dir}-${refocus.id}`) as HTMLButtonElement | null;
    const other = document.getElementById(`adc-${refocus.dir === "up" ? "down" : "up"}-${refocus.id}`) as HTMLButtonElement | null;
    (same && !same.disabled ? same : other)?.focus();
    setRefocus(null);
  }, [items, refocus]);

  const closeNew = (message?: string) => {
    setOpen(null);
    if (message) setStatus(message);
    requestAnimationFrame(() => newRef.current?.focus());
  };

  return (
    <section className="ld-card adc" aria-labelledby="adc-learn-h">
      <header className="ld-head">
        <h2 id="adc-learn-h" ref={headRef} tabIndex={-1}>Learnings</h2>
        {open !== "new" && (
          <button ref={newRef} type="button" className="btn btn-hero ld-btn" onClick={() => setOpen("new")} disabled={items === null}>
            New learning pick
          </button>
        )}
      </header>
      <p className="ld-sub">Courses and guides on AWS sites, shown to members in this order. Use Up and Down to change it.</p>
      <p className="sr-only" role="status" aria-live="polite">{status}</p>
      {status && <p className="ld-ok adc-status" aria-hidden="true">{status}</p>}

      {open === "new" && <LearningForm initial={EMPTY} topics={topics} onSaved={(m) => closeNew(m)} onCancel={() => closeNew()} />}

      {items === null ? (
        <p className="ld-empty" role="alert">We couldn&apos;t load the learning picks just now. Please refresh to try again.</p>
      ) : list.length === 0 ? (
        open !== "new" && <p className="ld-empty">No learning picks yet. Add the first one and publish it when it&apos;s ready.</p>
      ) : (
        <ol className="adc-list">
          {list.map((l, i) => (
            <LearningRow key={l.id} item={l} index={i} count={list.length} topics={topics} editing={open === l.id}
              onEdit={() => { setStatus(""); setOpen(l.id); }}
              onClosed={(m) => { setOpen(null); if (m) setStatus(m); }}
              onStatus={setStatus}
              onMoved={(id, dir) => setRefocus({ id, dir })}
              onDeleted={(m) => { setStatus(m); requestAnimationFrame(() => headRef.current?.focus()); }} />
          ))}
        </ol>
      )}
    </section>
  );
}
