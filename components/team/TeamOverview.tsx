/* The first tab of /admin and /leaders: what needs doing, quick actions, member numbers with joins per month,
   learning use, latest announcements; for Community Leaders and Super admins also the team, website pages and the
   latest changes. Plain props, so the preview can pass sample data. Blocks with nothing in them are left out. */
import Link from "next/link";
import type { ActivityLine, PageSwitch } from "@/lib/leaders";
import { ROLE_LABEL } from "@/lib/leaders";
import type { TeamData } from "@/lib/team";
import { PageSwitches } from "@/components/leaders/PageSwitches";
import { JoinsChart } from "./JoinsChart";

const n = (v: number) => v.toLocaleString("en-IN");
const day = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }) : "");

export function TeamOverview({ data, lead, pages, activity, hrefFor }: {
  data: TeamData; lead: boolean; pages?: PageSwitch[] | null; activity?: ActivityLine[] | null;
  /** Where the overview's links go (the preview keeps people inside the preview). */
  hrefFor: (path: string) => string;
}) {
  const { members, joins, todo, learning, announcements, team } = data;
  const joinedAny = joins && joins.some((m) => m.count > 0);
  return (
    <>
      {todo && (
        todo.length ? (
          <section className="mx-next tm-todo" aria-labelledby="tm-todo-h">
            <h2 id="tm-todo-h">{todo.length === 1 ? "One thing to look at" : `${todo.length} things to look at`}</h2>
            <ul className="tm-todo-list">
              {todo.map((t) => (
                <li key={t.key}><span>{t.text}</span><Link href={hrefFor(t.href)} className="tm-todo-go">{t.action}</Link></li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="mx-note" role="status">Nothing is waiting: no drafts, and every section that&rsquo;s on has something in it.</p>
        )
      )}

      <div className="tm-actions">
        <Link className="btn btn-hero" href={hrefFor("/admin?tab=announcements")}>Write an announcement</Link>
        <Link className="btn btn-ghost" href={hrefFor("/admin?tab=learnings")}>Add a learning pick</Link>
        <Link className="btn btn-ghost" href={hrefFor("/admin?tab=sections")}>Member sections</Link>
      </div>

      {members && (
        <dl className="mx-strip">
          <div><dt className="sr-only">Members</dt><dd><b>{n(members.total)}</b> <span>{members.total === 1 ? "person has" : "people have"} joined</span></dd></div>
          {members.joined30 > 0 && <div><dt className="sr-only">New</dt><dd><b>{n(members.joined30)}</b> <span>joined in the last 30 days</span></dd></div>}
          {members.active30 > 0 && <div><dt className="sr-only">Active</dt><dd><b>{n(members.active30)}</b> <span>visited in the last 30 days</span></dd></div>}
        </dl>
      )}

      <div className="mx-grid">
        {joinedAny && (
          <section className="mx-card is-wide" aria-labelledby="tm-joins-h">
            <div className="mx-card-head"><h2 id="tm-joins-h">People who joined, by month</h2><Link className="mx-more" href={hrefFor(lead ? "/leaders?tab=members" : "/admin?tab=members")}>All members</Link></div>
            <JoinsChart months={joins!} />
          </section>
        )}

        {learning && (learning.started + learning.done) > 0 && (
          <section className="mx-card" aria-labelledby="tm-learn-h">
            <div className="mx-card-head"><h2 id="tm-learn-h">Learning picks in use</h2></div>
            <dl className="tm-pair">
              <div><dt>Finished</dt><dd>{n(learning.done)}</dd></div>
              <div><dt>Started, not finished</dt><dd>{n(learning.started)}</dd></div>
            </dl>
            <p className="mx-small">By {n(learning.people)} {learning.people === 1 ? "member" : "members"}.</p>
          </section>
        )}

        {announcements && announcements.length > 0 && (
          <section className="mx-card" aria-labelledby="tm-ann-h">
            <div className="mx-card-head"><h2 id="tm-ann-h">Latest announcements</h2><Link className="mx-more" href={hrefFor("/admin?tab=announcements")}>All</Link></div>
            <ul className="mx-list">
              {announcements.map((a) => <li key={a.id}><span>{a.title}</span><span className="mx-list-meta">{day(a.publishedAt)}</span></li>)}
            </ul>
          </section>
        )}

        {lead && team && team.length > 0 && (
          <section className="mx-card" aria-labelledby="tm-team-h">
            <div className="mx-card-head"><h2 id="tm-team-h">The team</h2><Link className="mx-more" href={hrefFor("/leaders?tab=members")}>Change roles</Link></div>
            <ul className="tm-team">
              {team.map((p) => (
                <li key={p.id}><span><b>{p.name}</b>{p.username && <span className="tm-handle">@{p.username}</span>}</span><span className={`tm-role tm-role-${p.role}`}>{ROLE_LABEL[p.role]}</span></li>
              ))}
            </ul>
          </section>
        )}

        {lead && activity && activity.length > 0 && (
          <section className="mx-card" aria-labelledby="tm-log-h">
            <div className="mx-card-head"><h2 id="tm-log-h">Latest changes</h2><Link className="mx-more" href={hrefFor("/leaders?tab=activity")}>Full log</Link></div>
            <ul className="mx-list">
              {activity.slice(0, 6).map((a) => <li key={a.id}><span>{a.text}</span><span className="mx-list-meta">{day(a.at)}</span></li>)}
            </ul>
          </section>
        )}

        {lead && pages && pages.length > 0 && (
          <div className="tm-pages is-wide"><PageSwitches pages={pages} /></div>
        )}
      </div>
    </>
  );
}
