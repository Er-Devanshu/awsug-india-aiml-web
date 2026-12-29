/* Member home. Plain props, so /dashboard and the local preview (/dashboard/preview) draw the same thing.
   What it answers, top to bottom: what to do next, how I'm doing, then only the blocks that have something in them.
   A block with no data is left out, never shown empty. */
import { dashboardStreakShown, placeText } from "@/lib/streaks";
import Link from "next/link";
import type { ReactNode } from "react";
import { canLead, isTeam, ROLE_LABEL, type Role } from "@/lib/leaders";
import { ACCESS } from "@/lib/team";
import { whereLabel } from "@/lib/events-v2";
import {
  around, buildHistory, bySource, eventWhen, facts, fmt, levelProgress, pickNextUp, shortDate, SOURCE_LABEL, thresholds, windowStart,
  type DashAnnouncement, type Dashboard, type DashEvent, type LedgerRow, type LevelRow, type ProfileStep,
} from "@/lib/dashboard";
import { HistoryChart } from "./HistoryChart";

export type DashProps = {
  name: string; role: Role; data: Dashboard; ledger: LedgerRow[]; levels: LevelRow[]; open: string[];
  announcements: DashAnnouncement[]; event: DashEvent | null; steps: ProfileStep[]; now: number;
  loadFailed?: boolean; promoFailed?: boolean; banner?: ReactNode;
  /** The streak block is on (the Super admin switched "results" on; lib/pages.ts streaksShown). Left out: hidden. */
  streaks?: boolean;
  /** Team account (Admin, Community Leader, Super admin) with no authenticator app yet: the one step that opens their team pages. */
  needsAuthenticator?: boolean;
};

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>;

function NextUp({ next }: { next: ReturnType<typeof pickNextUp> }) {
  if (!next) {
    return (
      <section className="mx-next" aria-labelledby="mx-next-h">
        <h2 id="mx-next-h">You&rsquo;re all set</h2>
        <p className="mx-next-meta">New events are announced on Meetup first, and your next one will show here.</p>
        <Link className="btn btn-ghost mx-next-btn" href="/events">See past sessions</Link>
      </section>
    );
  }
  if (next.kind === "learning") {
    return (
      <section className="mx-next" aria-labelledby="mx-next-h">
        <h2 id="mx-next-h">Continue: {next.item.title}</h2>
        <p className="mx-next-meta">You started this course{next.item.topic ? ` · ${next.item.topic}` : ""}{next.item.level ? ` · ${next.item.level}` : ""}</p>
        <a className="btn btn-hero mx-next-btn" href={next.item.url} {...ext}>Open the course<NewTab /></a>
      </section>
    );
  }
  if (next.kind === "event") {
    const e = next.event;
    return (
      <section className="mx-next" aria-labelledby="mx-next-h">
        <h2 id="mx-next-h">{e.title}</h2>
        <p className="mx-next-meta">Our next event · {eventWhen(e.startsAt)} · {whereLabel(e)}</p>
        <a className="btn btn-hero mx-next-btn" href={e.url} {...ext}>RSVP on Meetup<NewTab /></a>
      </section>
    );
  }
  return (
    <section className="mx-next" aria-labelledby="mx-next-h">
      <h2 id="mx-next-h">Finish your profile: {next.steps.length} {next.steps.length === 1 ? "detail" : "details"} left</h2>
      <p className="mx-next-meta">{next.steps.map((s) => s.label).join(" · ")}</p>
      <Link className="btn btn-hero mx-next-btn" href="/dashboard/profile">Go to your profile</Link>
    </section>
  );
}

function Card({ id, title, aside, children, wide }: { id: string; title: string; aside?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <section className={wide ? "mx-card is-wide" : "mx-card"} aria-labelledby={`${id}-h`} id={id}>
      <div className="mx-card-head"><h2 id={`${id}-h`}>{title}</h2>{aside}</div>
      {children}
    </section>
  );
}

/** For team accounts: where their team pages are and what they can do there (the same rules as the Access tab). */
function TeamCard({ role }: { role: Role }) {
  const can = ACCESS.filter((a) => (a.who as Role[]).includes(role) && !(a.who as Role[]).includes("member")).map((a) => a.what);
  return (
    <section className="mx-next" aria-labelledby="mx-next-h">
      <h2 id="mx-next-h">Your team pages</h2>
      <p className="mx-next-meta">As {role === "admin" ? "an Admin" : role === "super_admin" ? "a Super admin" : "a Community Leader"} you can: {can.map((c, i) => (i === 0 ? c : c.charAt(0).toLowerCase() + c.slice(1))).join("; ")}.</p>
      <div className="mx-team-links">
        <Link className="btn btn-hero mx-next-btn" href="/admin">Open Admin</Link>
        {canLead(role) && <Link className="btn btn-ghost mx-next-btn" href="/leaders">Open Leaders</Link>}
      </div>
    </section>
  );
}

const Shape = ({ source }: { source: string }) => (
  <svg className="mx-shape" viewBox="0 0 12 12" aria-hidden="true">
    {source === "challenge" ? <rect className={`mx-mk mx-mk-challenge`} x="1" y="1" width="10" height="10" />
      : source === "blog" ? <polygon className="mx-mk mx-mk-blog" points="6,0.5 11.5,11 0.5,11" />
      : <circle className={`mx-mk mx-mk-${SOURCE_LABEL[source] ? source : "other"}`} cx="6" cy="6" r="5" />}
  </svg>
);

export function MemberDashboard(p: DashProps) {
  const { data, open } = p;
  const has = (slug: string) => open.includes(slug);
  const ranked = data.ranking_status === "ranked";
  const next = pickNextUp({ learningsOpen: has("learnings"), learning: data.learning, event: p.event, steps: p.steps });
  /* Team accounts (Admin, Community Leader, Super admin) aren't ranked: no level, points, streak or ranking blocks. */
  const team = isTeam(p.role);
  const strip = team ? [] : facts(data, p.ledger, p.now, has("learnings"));

  const from = windowStart(data.periods, p.now);
  const history = buildHistory(data.overall.points, p.ledger, from);
  const showHistory = !team && history.points.length >= 2;
  const sources = team ? [] : bySource(p.ledger);
  const near = ranked && !team ? around(data.ranking_overall) : [];
  /* Members only (lib/streaks.ts dashboardStreakShown): hidden, never a zero, for team roles or ranking_status "team". */
  const streakOn = dashboardStreakShown({ role: p.role, switchOn: !!p.streaks, rankingStatus: data.ranking_status, hasStreak: !!data.streak, anyActive: data.periods.some((x) => x.active) });
  const learnNext = has("learnings") ? data.learning.next.filter((n) => !(next?.kind === "learning" && next.item.id === n.id)).slice(0, 2) : [];
  const anns = has("announcements") ? p.announcements.slice(0, 2) : [];
  const recent = team ? [] : data.recent.slice(0, 5);
  /* The member's own quiz and challenge results (my_dashboard `results`); hidden when the field isn't there, and for team accounts. */
  const myResults = team || !data.results ? [] : data.results.slice(0, 4);
  /* The chart key names only the kinds of result this member actually has. */
  const keySources = Object.keys(SOURCE_LABEL).filter((k) => p.ledger.some((r) => r.source === k));
  const lvl = !team && data.overall.points > 0 ? levelProgress(data.overall) : null;
  const blocks = [showHistory, sources.length >= 2, near.length > 0, streakOn, myResults.length > 0, learnNext.length > 0, anns.length > 0, recent.length > 0].filter(Boolean).length;
  const profileCard = next?.kind !== "profile" && p.steps.length > 0;

  return (
    <div className={blocks < 2 ? "md mx is-small" : "md mx"}>
      <div className="mx-wrap">
        {p.banner}
        <header className="mx-head">
          <h1>Hello, {p.name}</h1>
          {lvl && <p className="mx-head-sub">Level {data.overall.level} · {lvl.text}</p>}
          {team && <p className="mx-head-sub">{ROLE_LABEL[p.role]} · on the community team, so not in the rankings</p>}
        </header>

        {p.loadFailed && <p className="mx-note" role="status">We couldn&rsquo;t load your points just now. Refresh the page to try again.</p>}
        {p.promoFailed && <p className="mx-note" role="status">We couldn&rsquo;t save your news emails choice. You can turn it on in <Link href="/dashboard/profile">your profile</Link>.</p>}

        {p.needsAuthenticator ? (
          <section className="mx-next" aria-labelledby="mx-next-h">
            <h2 id="mx-next-h">Set up the authenticator app to open {p.role === "admin" ? "Admin" : "Admin and Leaders"}</h2>
            <p className="mx-next-meta">You&rsquo;re {p.role === "admin" ? "an Admin" : p.role === "super_admin" ? "a Super admin" : "a Community Leader"}. Those pages ask for a 6-digit code from an app such as Google Authenticator or Microsoft Authenticator. It takes about two minutes.</p>
            <Link className="btn btn-hero mx-next-btn" href="/dashboard/profile#authenticator">Set up the authenticator app</Link>
          </section>
        ) : team ? (
          <TeamCard role={p.role} />
        ) : (
          <NextUp next={next} />
        )}

        {strip.length > 0 && (
          <dl className="mx-strip">
            {strip.map((f) => <div key={f.key}><dt className="sr-only">{f.key}</dt><dd><b>{f.value}</b>{f.context ? <span> · {f.context}</span> : null}</dd></div>)}
          </dl>
        )}

        {profileCard && (
          <Card id="mx-profile" title={`Your profile: ${p.steps.length} ${p.steps.length === 1 ? "detail" : "details"} left`}>
            <p className="mx-text">{p.steps.map((s) => s.label).join(" · ")}</p>
            <Link href="/dashboard/profile" className="mx-more">Add them</Link>
          </Card>
        )}

        <div className="mx-grid">
          {showHistory && (
            <Card id="mx-history" wide title="Your points over time">
              <HistoryChart start={history.start} points={history.points} from={from} to={p.now} levels={thresholds(p.levels, "overall", data.overall)} />
              <p className="mx-key">{keySources.map((k) => <span key={k}><Shape source={k} /> {SOURCE_LABEL[k]} </span>)}· hollow: took part, no points</p>
            </Card>
          )}

          {near.length > 0 && (
            <Card id="mx-around" title="Around you" aside={has("ranking") ? <Link href="/dashboard/ranking" className="mx-more">Full ranking</Link> : undefined}>
              <ol className="mx-rank">
                {near.map((r) => (
                  <li key={r.place} className={r.is_me ? "is-me" : undefined} aria-current={r.is_me ? "true" : undefined}>
                    <span className="mx-rank-place">{r.place}</span>
                    <span className="mx-rank-name">{r.is_me ? <>{r.username} <em>you</em></> : r.username}</span>
                    <span className="mx-rank-pts">{fmt(r.points)}</span>
                  </li>
                ))}
              </ol>
            </Card>
          )}

          {sources.length >= 2 && (
            <Card id="mx-sources" title="Where your points come from">
              <ul className="mx-bars">
                {sources.map((s) => (
                  <li key={s.source}>
                    <span className="mx-bar-label">{s.label}</span>
                    <span className="mx-bar-track"><span className={`mx-bar mx-bar-${s.source}`} style={{ width: `${Math.max(8, (s.points / sources[0].points) * 100)}%` }}><b>{fmt(s.points)}</b></span></span>
                    <span className="mx-bar-n">{s.count} {s.count === 1 ? "result" : "results"}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {streakOn && data.streak && (
            <Card id="mx-streak" title={`Taken part ${data.streak.current} ${data.streak.current === 1 ? "period" : "periods"} in a row`}>
              <p className="mx-text">
                {data.streak.done_this_period
                  ? `You've taken part this period. The next one starts after ${shortDate(data.streak.period_ends_on)}.`
                  : `Take part in anything by ${shortDate(data.streak.period_ends_on)} to keep it going.`}
                {data.streak.best > data.streak.current ? ` Your best is ${data.streak.best}.` : ""}
              </p>
              <ol className="mx-weeks" aria-label="The last 12 two-week periods">
                {data.periods.map((x, i) => {
                  const current = i === data.periods.length - 1;
                  return (
                    <li key={x.starts_on || i} className={`${x.active ? "is-on" : ""}${current ? " is-now" : ""}`}>
                      <span className="sr-only">{shortDate(x.starts_on)}: {x.active ? "took part" : "no activity"}{current ? ", this period" : ""}</span>
                    </li>
                  );
                })}
              </ol>
              <p className="mx-weeks-dates" aria-hidden="true"><span>{shortDate(data.periods[0]?.starts_on ?? "")}</span><span>this period</span></p>
            </Card>
          )}

          {learnNext.length > 0 && (
            <Card id="mx-learn" title="Learnings" aside={<Link href="/dashboard/learnings" className="mx-more">All learnings</Link>}>
              <ul className="mx-list">
                {learnNext.map((n) => (
                  <li key={n.id}>
                    <a href={n.url} {...ext}>{n.title}<NewTab /></a>
                    <span className="mx-list-meta">{[n.topic, n.level, n.started ? "started" : null].filter(Boolean).join(" · ")}</span>
                  </li>
                ))}
              </ul>
              {data.learning.published > 0 && <p className="mx-small">{fmt(data.learning.done)} of {fmt(data.learning.published)} {data.learning.published === 1 ? "course" : "courses"} done</p>}
            </Card>
          )}

          {anns.length > 0 && (
            <Card id="mx-ann" title="Latest announcements" aside={<Link href="/dashboard/announcements" className="mx-more">All announcements</Link>}>
              <ul className="mx-list">
                {anns.map((a) => (
                  <li key={a.id}>
                    <Link href="/dashboard/announcements">{a.title}</Link>
                    <span className="mx-list-meta">{shortDate(a.published_at ?? a.created_at)}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {myResults.length > 0 && (
            <Card id="mx-myresults" title="Your results" aside={p.streaks ? <Link href="/rewards#winners" className="mx-more">All results</Link> : undefined}>
              <ul className="mx-list">
                {myResults.map((r) => (
                  <li key={r.id} className="mx-res">
                    <Shape source={r.kind} />
                    <span className="mx-res-t">{r.title}<span className="mx-list-meta">{r.kindLabel} · {shortDate(r.heldOn)}{r.published ? "" : " · not published yet"}</span></span>
                    <span className="mx-res-p">{r.place ? `${placeText(r.place)}${r.takingPart ? ` of ${r.takingPart}` : ""}` : "Took part"}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {recent.length > 0 && (
            <Card id="mx-recent" title="Recent results">
              <ul className="mx-list">
                {recent.map((r, i) => (
                  <li key={`${r.at}-${i}`} className="mx-res">
                    <Shape source={r.source} />
                    <span className="mx-res-t">{r.title}<span className="mx-list-meta">{SOURCE_LABEL[r.source] ?? "Result"} · {shortDate(r.at)}</span></span>
                    <span className="mx-res-p">{r.points ? `+${fmt(r.points)}` : "0"}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
        {data.ranking_status === "hidden" && data.overall.points > 0 && (
          <p className="mx-small">Your username is hidden from rankings. You can change this in <Link href="/dashboard/profile">your profile</Link>.</p>
        )}
      </div>
    </div>
  );
}
