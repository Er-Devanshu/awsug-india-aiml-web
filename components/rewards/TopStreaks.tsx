"use client";

import { useState } from "react";
import { initialsOf, inARow, placeText, toneOf, type StreakRankRow, type StreakRanking } from "@/lib/streaks";
import type { ArtMap } from "@/lib/results-art";
import { Art } from "./Art";

/**
 * "Top 20 Streaks" on /rewards: two tables side by side from 1024px (1–10, 11–20), one list on phones. Each row: the
 * place (a metal medal for 1, 2 and 3, on gold, silver and bronze bars), avatar initials, the username and the streak
 * in a pill (counts up once). The signed-in member's row is marked "You"; a line under the tables gives their place
 * when it is outside the top 20. Pointing at, focusing or tapping a name shows that person's last 12 fortnights in
 * the strip under the tables (only the fortnights, never which activity).
 * Filled from public.streak_ranking() (lib/streak-board.ts) or SAMPLE_RANKING in the preview. Styles: streaks.css.
 */
/** Lets long usernames wrap after "_" rather than mid-word. */
export const Breakable = ({ s }: { s: string }) => <>{s.split("_").map((p, i, a) => <span key={i}>{p}{i < a.length - 1 && <>_<wbr /></>}</span>)}</>;

function Table({ rows, caption, art, spot, onSpot }: { rows: StreakRankRow[]; caption: string; art: ArtMap; spot: string | null; onSpot: (r: StreakRankRow | null, pin?: boolean) => void }) {
  return (
    <table className="rw-table">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr><th scope="col">#</th><th scope="col">Member</th><th scope="col"><span className="rw-th-streak">Streak</span></th></tr>
      </thead>
      <tbody>
        {rows.map((r) => {
          const top = r.place <= 3 ? r.place : 0;
          return (
            <tr key={r.username} className={[top && `rw-tr--${top}`, r.isMe && "is-me", spot === r.username && "is-spot"].filter(Boolean).join(" ") || undefined}>
              <td className="rw-td-place">
                {top ? <Art name={`medal-${top}`} art={art} className="rw-medal" /> : <span aria-hidden="true">{r.place}</span>}
                <span className="sr-only">{placeText(r.place)}</span>
              </td>
              <td className="rw-td-who">
                <button type="button" className="rw-who" aria-describedby="rw-spot-hint"
                  onPointerEnter={(e) => { if (e.pointerType === "mouse") onSpot(r); }}
                  onPointerLeave={(e) => { if (e.pointerType === "mouse") onSpot(null); }}
                  onFocus={() => onSpot(r)} onClick={() => onSpot(r, true)}>
                  <span className={`rw-av rw-av--${toneOf(r.username)}`} aria-hidden="true">{initialsOf(r.username)}</span>
                  <span className="rw-user"><Breakable s={r.username} /></span>
                  {r.isMe && <span className="rw-you">You</span>}
                </button>
              </td>
              <td className="rw-td-n"><span className="rw-pill"><span data-count={r.current}>{r.current}</span><span className="sr-only"> in a row, best {r.best}</span></span></td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function TopStreaks({ ranking, art }: { ranking: StreakRanking; art: ArtMap }) {
  const [hover, setHover] = useState<StreakRankRow | null>(null);
  const [pin, setPin] = useState<StreakRankRow | null>(null);
  const { top, me } = ranking;
  const shown = hover ?? pin ?? top[0] ?? null;
  const onSpot = (r: StreakRankRow | null, tap?: boolean) => { if (tap) setPin(r); else setHover(r); };
  if (top.length === 0) return <p className="rw-empty">The first names appear here after the first fortnight of taking part.</p>;
  const first = top.slice(0, 10), second = top.slice(10);
  return (
    <div className="rw-top" data-count-wrap="" data-arrive="">
      <div className={`rw-tables${second.length ? " rw-tables--2" : ""}`}>
        <Table rows={first} caption={second.length ? "Top streaks, places 1 to 10" : "Top streaks"} art={art} spot={shown?.username ?? null} onSpot={onSpot} />
        {second.length > 0 && <Table rows={second} caption="Top streaks, places 11 to 20" art={art} spot={shown?.username ?? null} onSpot={onSpot} />}
      </div>
      {shown && (
        <div className="rw-spot">
          <p className="rw-spot-who"><span className="rw-spot-name">{shown.username}</span><span className="rw-spot-sub">Last 12 fortnights · {inARow(shown.current)}, best {shown.best}</span></p>
          <ol className="rw-spot-tiles" aria-label={`${shown.username}, the last 12 fortnights, oldest first`}>
            {shown.recent.map((on, i) => <li key={i} className={on ? "is-on" : undefined}><span className="sr-only">{on ? "took part" : "no"}</span></li>)}
          </ol>
          <p id="rw-spot-hint" className="rw-spot-hint">Point at or tap a name to see their last 12 fortnights.</p>
        </div>
      )}
      {me && (
        <p className="rw-me"><span className="rw-me-place" aria-hidden="true">{me.place}</span><span>You&apos;re <strong>{placeText(me.place)}</strong>, with {inARow(me.current)}.</span></p>
      )}
    </div>
  );
}
