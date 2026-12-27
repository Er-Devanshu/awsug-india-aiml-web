"use client";
/* Member dashboard: the two rankings (overall points and challenge points) as accessible tabs. Usernames only.
   Top ten, the member's own row highlighted, and their own place below a separator when they are further down. */
import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { fmt, type Ranking, type RankingStatus, type RankRow } from "@/lib/dashboard";

/** en-GB ordinal: 1st 2nd 3rd 4th 11th 12th 13th 21st 22nd 101st 111th. */
export function ordinal(n: number): string {
  const tens = n % 100, ones = n % 10;
  const suffix = tens >= 11 && tens <= 13 ? "th" : ones === 1 ? "st" : ones === 2 ? "nd" : ones === 3 ? "rd" : "th";
  return `${fmt(n)}${suffix}`;
}

const TABS = [
  { key: "overall", label: "Overall" },
  { key: "challenge", label: "Challenges" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

/** Pointy-top hexagon points, radius r at (cx, cy). */
const hex = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90);
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

function Place({ place }: { place: number }) {
  if (place >= 1 && place <= 3) {
    return (
      <span className={`mdr-place mdr-medal mdr-medal-${place}`}>
        <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false">
          <polygon points={hex(16, 16, 14)} />
        </svg>
        <span className="mdr-medal-n" aria-hidden="true">{place}</span>
        <span className="mdr-sr">{ordinal(place)}</span>
      </span>
    );
  }
  return <span className="mdr-place"><span aria-hidden="true">{fmt(place)}</span><span className="mdr-sr">{ordinal(place)}</span></span>;
}

function Row({ row }: { row: RankRow }) {
  return (
    <li className={`mdr-row${row.is_me ? " mdr-me" : ""}`} aria-current={row.is_me ? "true" : undefined}>
      <Place place={row.place} />
      <span className="mdr-name">
        <span className="mdr-user">{row.username}</span>
        {row.is_me && <span className="mdr-you">You</span>}
      </span>
      <span className="mdr-pts">{fmt(row.points)}<span className="mdr-sr"> points</span></span>
    </li>
  );
}

function Board({ ranking, status }: { ranking: Ranking; status: RankingStatus }) {
  if (ranking.top.length === 0) {
    return <p className="md-empty mdr-empty">The ranking starts after the first quiz.</p>;
  }
  const meInTop = ranking.top.some((r) => r.is_me);
  const showOwn = status === "ranked" && !meInTop && ranking.my_place !== null && ranking.my_place > 10;
  return (
    <>
      <div className="mdr-cols" aria-hidden="true"><span>Place</span><span>Member</span><span>Points</span></div>
      <ol className="mdr-list">
        {ranking.top.map((r) => <Row key={`${r.place}-${r.username}`} row={r} />)}
      </ol>
      {showOwn && (
        <>
          <p className="mdr-gap" aria-hidden="true">…</p>
          <ol className="mdr-list mdr-own">
            <li className="mdr-row mdr-me" aria-current="true">
              <Place place={ranking.my_place!} />
              <span className="mdr-name"><span className="mdr-you">You</span></span>
              <span className="mdr-pts mdr-muted">Your place</span>
            </li>
          </ol>
        </>
      )}
    </>
  );
}

function StatusNote({ status }: { status: RankingStatus }) {
  if (status === "no_points") {
    return (
      <p className="mdr-note">
        Earn your first points to join the ranking. Rankings are open to members 18 and over who choose to appear.
      </p>
    );
  }
  if (status === "hidden") {
    return (
      <p className="mdr-note">
        You&rsquo;ve chosen not to appear on rankings, so others won&rsquo;t see you here.{" "}
        <Link href="/dashboard/profile" className="mdr-link">Turn it on in your profile</Link>
      </p>
    );
  }
  if (status === "team") {
    return <p className="mdr-note">Team members aren&rsquo;t ranked, because they write the quizzes.</p>;
  }
  return null;
}

export function Rankings({ status, overall, challenge }: { status: RankingStatus; overall: Ranking; challenge: Ranking }) {
  const [tab, setTab] = useState<TabKey>("overall");
  const base = useId();
  const refs = useRef<Record<TabKey, HTMLButtonElement | null>>({ overall: null, challenge: null });
  const data: Record<TabKey, Ranking> = { overall, challenge };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.findIndex((t) => t.key === tab);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const k = TABS[next].key;
    setTab(k);
    refs.current[k]?.focus();
  };

  const current = data[tab];
  const placed = status === "ranked" && current.my_place !== null;

  return (
    <section id="md-rankings" className="md-card mdr" aria-labelledby="md-rankings-h">
      <h2 id="md-rankings-h" className="md-card-h">Rankings</h2>
      <p className="md-card-sub mdr-sub" aria-live="polite">
        {placed
          ? <>You&rsquo;re <strong>{ordinal(current.my_place!)}</strong> of {fmt(current.ranked_members)}{tab === "challenge" ? " in challenges" : ""}</>
          : current.ranked_members > 0
            ? `${fmt(current.ranked_members)} ${current.ranked_members === 1 ? "member" : "members"} ranked`
            : "Members 18 and over who choose to appear"}
      </p>
      <StatusNote status={status} />

      <div role="tablist" aria-label="Choose a ranking" className="mdr-tabs" onKeyDown={onKey}>
        {TABS.map((t) => (
          <button key={t.key} ref={(el) => { refs.current[t.key] = el; }} type="button" role="tab"
            id={`${base}-tab-${t.key}`} aria-controls={`${base}-panel-${t.key}`} aria-selected={tab === t.key}
            tabIndex={tab === t.key ? 0 : -1} className="mdr-tab" onClick={() => setTab(t.key)}>
            {t.label}
          </button>
        ))}
      </div>
      {TABS.map((t) => (
        <div key={t.key} role="tabpanel" id={`${base}-panel-${t.key}`} aria-labelledby={`${base}-tab-${t.key}`}
          tabIndex={0} hidden={tab !== t.key} className="mdr-panel">
          <Board ranking={data[t.key]} status={status} />
        </div>
      ))}
    </section>
  );
}
