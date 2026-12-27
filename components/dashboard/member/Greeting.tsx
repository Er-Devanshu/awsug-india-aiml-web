/* Top of the member dashboard: the page h1, photo (or initial) in the site's hexagon, role, level badge with its
   progress bar, and the profile and sign-out actions. Server component, plain props. */
import Link from "next/link";
import { levelProgress, pts, type Level } from "@/lib/dashboard";
import { ROLE_LABEL, type Role } from "@/lib/leaders";

/** Points of a pointy-top hexagon of radius r centred on (cx, cy), for SVG `points`. */
export const hexPoints = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = ((60 * i - 90) * Math.PI) / 180;
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");

export function Greeting({ name, avatarUrl, role, level, empty, under18 }: {
  name: string; avatarUrl: string | null; role: Role; level: Level; empty: boolean; under18: boolean;
}) {
  const { pct, text } = levelProgress(level);
  const initial = (name.trim()[0] ?? "?").toUpperCase();

  return (
    <header className="md-greet">
      <div className="md-greet-top">
        <div className="md-avatar" aria-hidden="true">
          <div className="md-avatar-in">
            {avatarUrl ? <img src={avatarUrl} alt="" width={92} height={106} referrerPolicy="no-referrer" /> : <span>{initial}</span>}
          </div>
        </div>
        <div className="md-greet-text">
          <h1 className="md-title">Hello, {name}</h1>
          <p className="md-greet-role">You are signed in as a <strong>{ROLE_LABEL[role]}</strong>.</p>
        </div>
        <div className="md-greet-actions">
          <Link href="/dashboard/profile" className="btn btn-ghost">Your profile</Link>
          <form action="/auth/signout" method="post">
            <button type="submit" className="btn btn-ghost">Sign out</button>
          </form>
        </div>
      </div>

      <div className="md-level">
        <svg className="md-level-hex" viewBox="0 0 64 72" aria-hidden="true">
          <polygon points={hexPoints(32, 36, 32)} />
          <text x="32" y="37" textAnchor="middle" dominantBaseline="central">{level.level}</text>
        </svg>
        <div className="md-level-body">
          <p className="md-level-line"><strong>Level {level.level}</strong> <span>· {pts(level.points)}</span></p>
          <div className="md-bar" role="progressbar" aria-label={`Progress in level ${level.level}`} aria-valuemin={0} aria-valuemax={100}
            aria-valuenow={Math.round(pct * 100)} aria-valuetext={text}>
            <span style={{ width: `${Math.max(pct > 0 ? 2 : 0, pct * 100)}%` }} />
          </div>
          <p className="md-level-text">{text}</p>
        </div>
      </div>

      {empty && <p className="md-welcome">Everything starts at zero. The first quiz is on the way.</p>}
      {under18 && (
        <p className="md-welcome">You can join quizzes and learning like everyone else. To look after you, we keep you off public rankings.</p>
      )}
    </header>
  );
}
