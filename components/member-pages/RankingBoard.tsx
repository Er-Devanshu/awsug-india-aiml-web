"use client";
/* /dashboard/ranking body: the overall and challenge rankings (up to 100 each) as accessible tabs, usernames only,
   the member's own row highlighted, and the same status messages as the dashboard's Rankings card. */
import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { RankingRow } from "@/lib/content";
import type { Track } from "@/lib/member-pages";
import { EmptyHex, hexPoints } from "./PageFrame";

const fmt = (n: number) => new Intl.NumberFormat("en-IN").format(n);
/** en-GB ordinal: 1st 2nd 3rd 4th 11th 12th 13th 21st. */
function ordinal(n: number): string {
  const tens = n % 100, ones = n % 10;
  return `${fmt(n)}${tens >= 11 && tens <= 13 ? "th" : ones === 1 ? "st" : ones === 2 ? "nd" : ones === 3 ? "rd" : "th"}`;
}
const TABS: { key: Track; label: string }[] = [
  { key: "overall", label: "Overall" },
  { key: "challenge", label: "Challenges" },
];

export type BoardTrack = { rows: RankingRow[]; myPlace: number | null; rankedMembers: number; failed?: boolean };

function StatusNote({ status, profileHref }: { status: string; profileHref: string }) {
  if (status === "no_points") {
    return <p className="mdr-note">Earn your first points to join the ranking. Rankings show members who choose to appear.</p>;
  }
  if (status === "hidden") {
    return (
      <p className="mdr-note">
        You&rsquo;ve chosen not to appear on rankings, so others won&rsquo;t see you here.{" "}
        <Link href={profileHref} className="mdr-link">Turn it on in your profile</Link>
      </p>
    );
  }
  if (status === "team") return <p className="mdr-note">Team members aren&rsquo;t ranked, because they write the quizzes.</p>;
  return null;
}

function Place({ place }: { place: number }) {
  if (place <= 3) {
    return (
      <span className={`mdr-place mdr-medal mdr-medal-${place}`}>
        <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true" focusable="false"><polygon points={hexPoints(16, 16, 14)} /></svg>
        <span className="mdr-medal-n" aria-hidden="true">{place}</span>
        <span className="md-sr">{ordinal(place)}</span>
      </span>
    );
  }
  return <span className="mdr-place"><span aria-hidden="true">{fmt(place)}</span><span className="md-sr">{ordinal(place)}</span></span>;
}

function Table({ track, label, me }: { track: BoardTrack; label: string; me: string | null }) {
  if (track.failed) return <p className="md-notice" role="status">We couldn&apos;t load this ranking just now. Please refresh in a moment.</p>;
  if (track.rows.length === 0) return <p className="md-empty mp-empty"><EmptyHex />The ranking starts after the first quiz.</p>;
  const mine = (r: RankingRow) => me !== null && r.username === me;
  const meShown = track.rows.some(mine);
  const showOwn = !meShown && track.myPlace !== null && track.myPlace > (track.rows.at(-1)?.place ?? 0);
  return (
    <table className="mp-rank">
      <caption className="md-sr">{label} ranking, top {fmt(track.rows.length)}</caption>
      <thead>
        <tr><th scope="col">Place</th><th scope="col">Member</th><th scope="col">Points</th></tr>
      </thead>
      <tbody>
        {track.rows.map((r) => (
          <tr key={`${r.place}-${r.username}`} className={mine(r) ? "mp-me" : undefined} aria-current={mine(r) ? "true" : undefined}>
            <td><Place place={r.place} /></td>
            <th scope="row"><span className="mdr-name"><span className="mdr-user">{r.username}</span>{mine(r) && <span className="mdr-you">You</span>}</span></th>
            <td className="mp-rank-pts">{fmt(r.points)}</td>
          </tr>
        ))}
      </tbody>
      {showOwn && (
        <tbody className="mp-rank-own">
          <tr className="mp-me" aria-current="true">
            <td><Place place={track.myPlace!} /></td>
            <th scope="row"><span className="mdr-name"><span className="mdr-you">You</span></span></th>
            <td className="mp-rank-pts mdr-muted">Your place</td>
          </tr>
        </tbody>
      )}
    </table>
  );
}

export function RankingBoard({ status, me, overall, challenge, profileHref = "/dashboard/profile" }: {
  status: string; me: string | null; overall: BoardTrack; challenge: BoardTrack; profileHref?: string;
}) {
  const [tab, setTab] = useState<Track>("overall");
  const base = useId();
  const refs = useRef<Record<Track, HTMLButtonElement | null>>({ overall: null, challenge: null });
  const data: Record<Track, BoardTrack> = { overall, challenge };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.findIndex((t) => t.key === tab);
    let next = -1;
    if (e.key === "ArrowRight") next = (i + 1) % TABS.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setTab(TABS[next].key);
    refs.current[TABS[next].key]?.focus();
  };

  const cur = data[tab];
  const placed = status === "ranked" && cur.myPlace !== null;

  return (
    <section className="md-card mdr mp-board" aria-label="Rankings">
      <p className="md-card-sub mdr-sub mp-board-sub" aria-live="polite">
        {placed
          ? <>You&rsquo;re <strong>{ordinal(cur.myPlace!)}</strong> of {fmt(cur.rankedMembers)}{tab === "challenge" ? " in challenges" : ""}</>
          : cur.rankedMembers > 0
            ? `${fmt(cur.rankedMembers)} ${cur.rankedMembers === 1 ? "member" : "members"} ranked`
            : "Members who choose to appear"}
      </p>
      <StatusNote status={status} profileHref={profileHref} />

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
          <Table track={data[t.key]} label={t.label} me={me} />
        </div>
      ))}
    </section>
  );
}
