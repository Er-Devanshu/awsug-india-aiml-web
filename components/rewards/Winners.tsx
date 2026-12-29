"use client";

import { useId, useState } from "react";
import { placeText } from "@/lib/streaks";
import { filterKind, kindsOf, publicName, resultDate, sortResults, type PublishedResult, type ResultPlacing } from "@/lib/results";
import type { ArtMap } from "@/lib/results-art";
import { Art } from "./Art";
import { Breakable } from "./TopStreaks";

/**
 * "This Period's Winners" on /rewards: one rich card per kind that has a published result (kinds come from the data:
 * quiz, challenge, swag, and any later kind), each with its picture and the first three with medals. Tapping a card
 * opens the full result in place below the cards (all placings, dates, how many took part), with the earlier results
 * and a filter by kind reachable from there; each earlier result opens in place too. Hidden names show as
 * "A member"; the signed-in member's own placing is marked "You". Team accounts never appear (the database leaves
 * them out). Filled from public.published_results() (lib/results-board.ts) or SAMPLE_RESULTS in the preview.
 */

/** Picture and colour per known kind; any other kind gets the star and the fourth colour. */
const LOOK: Record<string, { art: string; tone: string }> = {
  quiz: { art: "trophy", tone: "a" }, challenge: { art: "summit", tone: "b" }, swag: { art: "gift", tone: "c" },
};
const lookOf = (kind: string) => LOOK[kind] ?? { art: "star", tone: "d" };

function Name({ p }: { p: ResultPlacing }) {
  return (
    <span className={`rw-wname${p.username ? "" : " is-hidden"}`}>
      {p.username ? <Breakable s={p.username} /> : publicName(p)}{p.isMe && <span className="rw-you">You</span>}
    </span>
  );
}

function Places({ list, art }: { list: ResultPlacing[]; art: ArtMap }) {
  return (
    <ol className="rw-places">
      {list.map((p) => (
        <li key={p.place} className={p.isMe ? "is-me" : undefined}>
          {p.place <= 3 ? <Art name={`medal-${p.place}`} art={art} className="rw-medal" /> : <span className="rw-place" aria-hidden="true">{p.place}</span>}
          <span className="sr-only">{placeText(p.place)}: </span>
          <Name p={p} />
        </li>
      ))}
    </ol>
  );
}

function Earlier({ r, art }: { r: PublishedResult; art: ArtMap }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const first = r.placings.find((p) => p.place === 1);
  return (
    <li className={`rw-er${open ? " is-open" : ""}`}>
      <button type="button" className="rw-er-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <span className={`rw-chip rw-chip--${lookOf(r.kind).tone}`}>{r.kindLabel}</span>
        <span className="rw-er-main"><span className="rw-er-title">{r.title}</span><span className="rw-er-meta">{resultDate(r.heldOn)} · {r.takingPart} took part</span></span>
        {first && <span className="rw-er-first"><span className="sr-only">1st: </span>{publicName(first)}</span>}
        <svg className="rw-chev" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M4 6l4 4 4-4" /></svg>
      </button>
      <div id={id} className="rw-er-panel" hidden={!open}>
        <p className="rw-meta">Published {resultDate(r.publishedOn)}</p>
        <Places list={r.placings} art={art} />
      </div>
    </li>
  );
}

export function Winners({ results, art }: { results: PublishedResult[]; art: ArtMap }) {
  const sorted = sortResults(results);
  const ORDER = ["quiz", "challenge", "swag"];
  const rank = (k: string) => (ORDER.indexOf(k) + 1 || 99);
  const kinds = kindsOf(sorted).sort((a, b) => rank(a.kind) - rank(b.kind));
  const latest = kinds.map((k) => sorted.find((r) => r.kind === k.kind)!);
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const panelId = useId();
  const current = latest.find((r) => r.id === open) ?? null;
  const earlier = filterKind(sorted, filter).filter((r) => r.id !== current?.id);

  const toggle = (r: PublishedResult) => {
    setOpen((o) => (o === r.id ? null : r.id));
    setFilter(r.kind);
  };

  return (
    <div className="rw-win">
      <ul className={`rw-cards rw-cards--${Math.min(latest.length, 4)}`}>
        {latest.map((r, i) => {
          const look = lookOf(r.kind);
          const top3 = r.placings.filter((p) => p.place <= 3);
          return (
            <li key={r.kind} className={`rw-card rw-card--${look.tone}${open === r.id ? " is-open" : ""}`} data-tilt="" data-arrive="" style={{ ["--d" as string]: i }}>
              <button type="button" className="rw-card-btn" aria-expanded={open === r.id} aria-controls={panelId} onClick={() => toggle(r)}>
                <span className="rw-card-head">
                  <span className="rw-card-h">{r.kindLabel} Winners</span>
                  <span className="rw-card-sub">{r.title}</span>
                </span>
                <Art name={look.art} art={art} className="rw-card-art" />
                <span className="rw-card-list">
                  {top3.map((p) => (
                    <span key={p.place} className={`rw-card-row${p.isMe ? " is-me" : ""}`}>
                      <Art name={`medal-${p.place}`} art={art} className="rw-medal" />
                      <span className="sr-only">{placeText(p.place)}: </span>
                      <Name p={p} />
                    </span>
                  ))}
                </span>
                <span className="rw-card-more">{open === r.id ? "Close the full result" : "See the full result"}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div id={panelId} className="rw-full" hidden={!current}>
        {current && (
          <>
            <div className="rw-full-head">
              <span className={`rw-chip rw-chip--${lookOf(current.kind).tone}`}>{current.kindLabel}</span>
              <h3 className="rw-full-title">{current.title}</h3>
              <p className="rw-meta"><span>Held {resultDate(current.heldOn)}</span><span>Published {resultDate(current.publishedOn)}</span><span><strong>{current.takingPart}</strong> took part</span></p>
            </div>
            <Places list={current.placings} art={art} />
          </>
        )}
      </div>

      <div className="rw-earlier">
        <div className="rw-earlier-top">
          <h3 className="rw-earlier-h">Earlier results</h3>
          {kinds.length > 1 && (
            <div className="rw-filter" role="group" aria-label="Show results for">
              <button type="button" aria-pressed={filter === null} onClick={() => setFilter(null)}>All</button>
              {kinds.map((k) => <button key={k.kind} type="button" aria-pressed={filter === k.kind} onClick={() => setFilter(k.kind)}>{k.plural}</button>)}
            </div>
          )}
        </div>
        {earlier.length ? <ul className="rw-er-list">{earlier.map((r) => <Earlier key={r.id} r={r} art={art} />)}</ul> : <p className="rw-meta">Nothing earlier yet.</p>}
      </div>
    </div>
  );
}
