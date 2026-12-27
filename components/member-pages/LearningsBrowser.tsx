"use client";
/* /dashboard/learnings body: every published course with the member's own progress, a progress summary,
   topic and level filters (kept in the address as ?topic=&level= so a filtered list can be shared or reloaded),
   and Start / Mark as done / Undo on each course. In preview everything changes locally; the server is never called. */
import { useMemo, useState, useTransition } from "react";
import { setLearningProgress } from "@/app/dashboard/learning-actions";
import { friendlyError } from "@/lib/auth-errors";
import { BUILDER_ID_URL, LEVEL_LABEL, type LearningLevel } from "@/lib/content";
import { filterLearnings, learningFacets, progressSummary, type LearningWithProgress, type Progress } from "@/lib/member-pages";
import { EmptyHex } from "./PageFrame";

const fmt = (n: number) => new Intl.NumberFormat("en-IN").format(n);

function LearningItemCard({ item, preview, onChange }: { item: LearningWithProgress; preview: boolean; onChange: (id: string, p: Progress) => void }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const titleId = `mp-l-${item.id}`;
  const done = item.progress === "done";

  const send = (status: "done" | "clear", next: Progress) => {
    setError(null);
    if (preview) { onChange(item.id, next); return; }
    start(async () => {
      try {
        const res = await setLearningProgress(item.id, status);
        if (res.error) setError(res.error);
        else onChange(item.id, next);
      } catch {
        setError(friendlyError(null));
      }
    });
  };

  const onStart = () => {
    if (item.progress !== "none") return;
    onChange(item.id, "started");
    if (!preview) setLearningProgress(item.id, "started").catch(() => {});
  };

  return (
    <li className={`mdl-item mp-litem${done ? " mdl-done" : ""}`}>
      <h2 id={titleId} className="mdl-title mp-ltitle">{item.title}</h2>
      {(item.topic || item.level) && (
        <ul className="mdl-chips" aria-label="About this course">
          {item.topic && <li className="mdl-chip">{item.topic}</li>}
          {item.level && <li className="mdl-chip mdl-chip-level">{LEVEL_LABEL[item.level]}</li>}
        </ul>
      )}
      {item.summary && <p className="mp-lsummary">{item.summary}</p>}
      {item.progress === "started" && <p className="mp-lstate">Started</p>}
      {done ? (
        <div className="mdl-actions">
          <p className="mdl-state" role="status">
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" focusable="false"><path d="M5 10.5l3.2 3L15 7" /></svg>
            Done
          </p>
          <button type="button" className="mdl-btn mdl-btn-quiet" disabled={pending} onClick={() => send("clear", "none")} aria-describedby={titleId}>
            {pending ? "Saving…" : "Undo"}
          </button>
        </div>
      ) : (
        <div className="mdl-actions">
          <a className="mdl-btn mdl-btn-main" href={item.url} target="_blank" rel="noopener noreferrer" onClick={onStart} aria-describedby={titleId}>
            {item.progress === "started" ? "Continue" : "Start"}<span className="md-sr"> (opens in a new tab)</span>
          </a>
          <button type="button" className="mdl-btn" disabled={pending} onClick={() => send("done", "done")} aria-describedby={titleId}>
            {pending ? "Saving…" : "Mark as done"}
          </button>
        </div>
      )}
      {error && <p className="mdl-error" role="alert">{error}</p>}
    </li>
  );
}

function Chips<T extends string>({ label, options, value, onPick, text }: {
  label: string; options: T[]; value: T | null; onPick: (v: T | null) => void; text: (v: T) => string;
}) {
  return (
    <div className="mp-filter" role="group" aria-label={label}>
      <span className="mp-filter-l" aria-hidden="true">{label}</span>
      <div className="mp-chips">
        <button type="button" className="mp-chip" aria-pressed={value === null} onClick={() => onPick(null)}>All</button>
        {options.map((o) => (
          <button key={o} type="button" className="mp-chip" aria-pressed={value?.toLowerCase() === o.toLowerCase()} onClick={() => onPick(o)}>{text(o)}</button>
        ))}
      </div>
    </div>
  );
}

export function LearningsBrowser({ items: initial, initialTopic = null, initialLevel = null, preview = false }: {
  items: LearningWithProgress[]; initialTopic?: string | null; initialLevel?: string | null; preview?: boolean;
}) {
  const [changes, setChanges] = useState<Record<string, Progress>>({});
  const items = useMemo(() => initial.map((i) => (changes[i.id] ? { ...i, progress: changes[i.id] } : i)), [initial, changes]);
  const { topics, levels } = useMemo(() => learningFacets(initial), [initial]);
  const [topic, setTopic] = useState<string | null>(topics.find((t) => t.toLowerCase() === initialTopic?.toLowerCase()) ?? null);
  const [level, setLevel] = useState<LearningLevel | null>(levels.find((l) => l === initialLevel) ?? null);

  const sync = (t: string | null, l: string | null) => {
    const url = new URL(window.location.href);
    if (t) url.searchParams.set("topic", t); else url.searchParams.delete("topic");
    if (l) url.searchParams.set("level", l); else url.searchParams.delete("level");
    window.history.replaceState(null, "", url);
  };
  const pickTopic = (t: string | null) => { setTopic(t); sync(t, level); };
  const pickLevel = (l: LearningLevel | null) => { setLevel(l); sync(topic, l); };

  if (initial.length === 0) {
    return <p className="md-empty mp-empty"><EmptyHex />Courses picked by our admins are on the way.</p>;
  }

  const sum = progressSummary(items);
  const shown = filterLearnings(items, topic, level);
  const pct = sum.total ? Math.round((sum.done / sum.total) * 100) : 0;

  return (
    <>
      <section className="md-card mp-lsum" aria-labelledby="mp-lsum-h">
        <h2 id="mp-lsum-h" className="md-card-h">Your progress</h2>
        <p className="md-card-sub">{fmt(sum.done)} of {fmt(sum.total)} {sum.total === 1 ? "course" : "courses"} done</p>
        <div className="md-bar md-bar-thin" role="progressbar" aria-label="Courses done" aria-valuemin={0} aria-valuemax={sum.total} aria-valuenow={sum.done} aria-valuetext={`${sum.done} of ${sum.total} courses done`}>
          <span style={{ width: `${pct}%` }} />
        </div>
        <dl className="mdl-counts mp-lcounts">
          <div><dt><i className="mdl-key mdl-key-done" aria-hidden="true" />Done</dt><dd>{fmt(sum.done)}</dd></div>
          <div><dt><i className="mdl-key mdl-key-started" aria-hidden="true" />Started</dt><dd>{fmt(sum.started)}</dd></div>
          <div><dt><i className="mdl-key" aria-hidden="true" />Not started yet</dt><dd>{fmt(sum.notYet)}</dd></div>
        </dl>
        <p className="mdl-note">
          These courses are on AWS sites. You&rsquo;ll need an AWS Builder ID to use them.{" "}
          <a href={BUILDER_ID_URL} target="_blank" rel="noopener noreferrer" className="mdl-link">
            Get a Builder ID<span className="md-sr"> (opens in a new tab)</span>
          </a>
        </p>
      </section>

      {(topics.length > 1 || levels.length > 1) && (
        <div className="mp-filters">
          {topics.length > 1 && <Chips label="Topic" options={topics} value={topic} onPick={pickTopic} text={(t) => t} />}
          {levels.length > 1 && <Chips label="Level" options={levels} value={level} onPick={pickLevel} text={(l) => LEVEL_LABEL[l]} />}
        </div>
      )}
      <p className="mp-count" role="status">
        {shown.length === items.length ? `${fmt(items.length)} ${items.length === 1 ? "course" : "courses"}` : `Showing ${fmt(shown.length)} of ${fmt(items.length)} courses`}
      </p>

      {shown.length > 0 ? (
        <ul className="mdl-list mp-llist">
          {shown.map((i) => <LearningItemCard key={i.id} item={i} preview={preview} onChange={(id, p) => setChanges((c) => ({ ...c, [id]: p }))} />)}
        </ul>
      ) : (
        <div className="md-empty mp-empty">
          <EmptyHex />
          <span>No courses match these filters.{" "}
            <button type="button" className="mp-textbtn" onClick={() => { setTopic(null); setLevel(null); sync(null, null); }}>Show all courses</button>
          </span>
        </div>
      )}
    </>
  );
}
