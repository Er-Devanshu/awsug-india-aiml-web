/* The first tab of /super, in this order: four real numbers, people who joined per week, what to set up next (only
   real gaps), and the latest activity. */
import Link from "next/link";
import { ActivityLog } from "@/components/leaders/ActivityLog";
import { JoinsChart } from "@/components/team/JoinsChart";
import type { ActivityLine } from "@/lib/leaders";
import { setUpNext, weekLabel, type SuperOverview } from "@/lib/super-overview";

const n = (v: number) => v.toLocaleString("en-IN");

export function SuperOverviewTab({ overview, activity, hrefFor }: {
  overview: SuperOverview; activity: ActivityLine[] | null; hrefFor: (key: string) => string;
}) {
  const todo = setUpNext(overview);
  const { members, joinedByWeek } = overview;
  const weeks = joinedByWeek.map((w) => ({ key: w.weekStartsOn, label: weekLabel(w.weekStartsOn), count: w.members }));
  const joinedAny = weeks.some((w) => w.count > 0);
  const nums: [number, string][] = [
    [members.total, "Members"],
    [members.joined30, "Joined in the last 30 days"],
    [members.active7, "Active in the last 7 days"],
    [members.unfinished, "Unfinished sign-ups"],
  ];

  return (
    <>
      <section aria-labelledby="sa-nums-h">
        <h2 id="sa-nums-h" className="sr-only">Members in numbers</h2>
        <dl className="sa-nums">
          {nums.map(([v, label]) => <div key={label}><dt>{label}</dt><dd>{n(v)}</dd></div>)}
        </dl>
      </section>

      <section className="mx-card" aria-labelledby="sa-joins-h">
        <div className="mx-card-head"><h2 id="sa-joins-h">People who joined, by week</h2><Link className="mx-more" href={hrefFor("members")}>All members</Link></div>
        {joinedAny && weeks.length
          ? <JoinsChart months={weeks} span="weeks" caption="Each column is a week, starting on the date shown. The outlined week is this week, so far." />
          : <p className="mx-text">No one has joined in the last 12 weeks.</p>}
      </section>

      <section className="mx-card" aria-labelledby="sa-next-h">
        <div className="mx-card-head"><h2 id="sa-next-h">Set up next</h2></div>
        {todo.length ? (
          <ul className="tm-todo-list sa-todo">
            {todo.map((t) => <li key={t.key}><span>{t.text}</span><Link href={hrefFor(t.tab)} className="tm-todo-go">{t.action}</Link></li>)}
          </ul>
        ) : (
          <p className="mx-text">Nothing to set up: the whole team has the authenticator app, every page that&rsquo;s on has something in it, and there are no drafts.</p>
        )}
      </section>

      <ActivityLog lines={activity ? activity.slice(0, 6) : null} title="Latest activity" sub="The most recent changes, newest first."
        more={<Link className="mx-more" href={hrefFor("activity")}>Full activity log</Link>} />
    </>
  );
}
