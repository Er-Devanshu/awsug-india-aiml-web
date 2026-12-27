"use client";
/* Member dashboard: learning picks from our admins. A ring of done and started out of everything published, up to
   three next picks with Start / Mark as done, and a note about the free AWS Builder ID. In preview everything
   changes locally only; the server is never called. */
import { useState, useTransition } from "react";
import { setLearningProgress } from "@/app/dashboard/learning-actions";
import { friendlyError } from "@/lib/auth-errors";
import { fmt, type Learning, type NextLearning } from "@/lib/dashboard";

type Mark = "started" | "done" | "clear";

const R_OUT = 52, R_IN = 38, C_OUT = 2 * Math.PI * R_OUT, C_IN = 2 * Math.PI * R_IN;

function Ring({ done, started, published }: { done: number; started: number; published: number }) {
  const d = published ? Math.min(1, done / published) : 0;
  const s = published ? Math.min(1, started / published) : 0;
  return (
    <svg className="mdl-ring" viewBox="0 0 128 128" width="128" height="128" aria-hidden="true" focusable="false">
      <circle className="mdl-track" cx="64" cy="64" r={R_OUT} />
      <circle className="mdl-track" cx="64" cy="64" r={R_IN} />
      {d > 0 && (
        <circle className="mdl-arc mdl-arc-done" cx="64" cy="64" r={R_OUT} transform="rotate(-90 64 64)"
          strokeDasharray={`${C_OUT * d} ${C_OUT}`} />
      )}
      {s > 0 && (
        <circle className="mdl-arc mdl-arc-started" cx="64" cy="64" r={R_IN} transform="rotate(-90 64 64)"
          strokeDasharray={`${C_IN * s} ${C_IN}`} />
      )}
      <text x="64" y="62" textAnchor="middle" className="mdl-ring-n">{fmt(done)}</text>
      <text x="64" y="80" textAnchor="middle" className="mdl-ring-l">of {fmt(published)}</text>
    </svg>
  );
}

function Item({ item, mark, preview, onMark }: {
  item: NextLearning; mark: Mark | undefined; preview: boolean; onMark: (id: string, m: Mark) => void;
}) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const started = mark === "started" || mark === "done" || (item.started && mark !== "clear");
  const done = mark === "done";
  const titleId = `mdl-t-${item.id}`;

  const send = (m: Mark) => {
    setError(null);
    if (preview) { onMark(item.id, m); return; }
    start(async () => {
      try {
        const res = await setLearningProgress(item.id, m);
        if (res.error) setError(res.error);
        else onMark(item.id, m);
      } catch {
        setError(friendlyError(null));
      }
    });
  };

  const onStart = () => {
    if (started) return;
    onMark(item.id, "started");
    if (!preview) setLearningProgress(item.id, "started").catch(() => {});
  };

  return (
    <li className={`mdl-item${done ? " mdl-done" : ""}`}>
      <h3 id={titleId} className="mdl-title">{item.title}</h3>
      {(item.topic || item.level) && (
        <ul className="mdl-chips" aria-label="About this pick">
          {item.topic && <li className="mdl-chip">{item.topic}</li>}
          {item.level && <li className="mdl-chip mdl-chip-level">{item.level}</li>}
        </ul>
      )}
      {done ? (
        <div className="mdl-actions">
          <p className="mdl-state" role="status">
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M5 10.5l3.2 3L15 7" /></svg>
            Done
          </p>
          <button type="button" className="mdl-btn mdl-btn-quiet" disabled={pending} onClick={() => send("clear")}
            aria-describedby={titleId}>
            {pending ? "Saving…" : "Undo"}
          </button>
        </div>
      ) : (
        <div className="mdl-actions">
          <a className="mdl-btn mdl-btn-main" href={item.url} target="_blank" rel="noopener noreferrer" onClick={onStart}
            aria-describedby={titleId}>
            {started ? "Continue" : "Start"}<span className="mdr-sr"> (opens in a new tab)</span>
          </a>
          <button type="button" className="mdl-btn" disabled={pending} onClick={() => send("done")} aria-describedby={titleId}>
            {pending ? "Saving…" : "Mark as done"}
          </button>
        </div>
      )}
      {error && <p className="mdl-error" role="alert">{error}</p>}
    </li>
  );
}

export function LearningPanel({ learning, preview = false }: { learning: Learning; preview?: boolean }) {
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const onMark = (id: string, m: Mark) => setMarks((prev) => ({ ...prev, [id]: m }));

  // Counts come from the server (refreshed after each change). In preview, apply the local marks on top.
  let { done, started } = learning;
  if (preview) {
    for (const n of learning.next) {
      const m = marks[n.id];
      if (!m) continue;
      if (m === "done") { done += 1; if (n.started) started -= 1; }
      else if (m === "started" && !n.started) started += 1;
      else if (m === "clear" && n.started) started -= 1;
    }
  }
  const published = learning.published;
  done = Math.max(0, Math.min(published, done));
  started = Math.max(0, Math.min(published - done, started));
  const notYet = Math.max(0, published - done - started);

  return (
    <section id="md-learning" className="md-card mdl" aria-labelledby="md-learning-h">
      <h2 id="md-learning-h" className="md-card-h">Learning</h2>
      {published === 0 ? (
        <>
          <p className="md-card-sub">Short courses picked by our admins, to learn at your own pace.</p>
          <p className="md-empty mdl-empty">Learning picks from our admins are on the way.</p>
        </>
      ) : (
        <>
          <p className="md-card-sub">{fmt(done)} of {fmt(published)} learning {published === 1 ? "pick" : "picks"} done</p>
          <div className="mdl-summary">
            <Ring done={done} started={started} published={published} />
            <dl className="mdl-counts">
              <div><dt><i className="mdl-key mdl-key-done" aria-hidden="true" />Done</dt><dd>{fmt(done)}</dd></div>
              <div><dt><i className="mdl-key mdl-key-started" aria-hidden="true" />Started</dt><dd>{fmt(started)}</dd></div>
              <div><dt><i className="mdl-key" aria-hidden="true" />Not started yet</dt><dd>{fmt(notYet)}</dd></div>
            </dl>
          </div>
          {learning.next.length > 0 ? (
            <>
              <h3 className="mdl-next-h">Up next</h3>
              <ul className="mdl-list">
                {learning.next.slice(0, 3).map((n) => (
                  <Item key={n.id} item={n} mark={marks[n.id]} preview={preview} onMark={onMark} />
                ))}
              </ul>
            </>
          ) : (
            <p className="md-empty mdl-empty">You&rsquo;ve worked through every pick so far. New ones are on the way.</p>
          )}
          <p className="mdl-note">
            These courses are on AWS sites and need a free AWS Builder ID.{" "}
            <a href="https://aws.amazon.com/id/builder/" target="_blank" rel="noopener noreferrer" className="mdl-link">
              Get a Builder ID<span className="mdr-sr"> (opens in a new tab)</span>
            </a>
          </p>
        </>
      )}
    </section>
  );
}
