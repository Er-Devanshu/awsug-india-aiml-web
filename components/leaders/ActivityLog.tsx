/* The last 50 changes, newest first, as plain sentences (built in lib/leaders.ts describeActivity). `title`, `sub`
   and `more` let the Super admin overview show the latest few with a link to the full log. */
import type { ActivityLine } from "@/lib/leaders";
import { fmtTime } from "./MembersTable";

export function ActivityLog({ lines, title = "Activity log", sub = "The last 50 changes, newest first.", more }: {
  lines: ActivityLine[] | null; title?: string; sub?: string; more?: React.ReactNode;
}) {
  return (
    <section className="ld-card" aria-labelledby="ld-log-h">
      <header className="ld-head"><h2 id="ld-log-h">{title}</h2>{more}</header>
      <p className="ld-sub">{sub}</p>
      {lines === null ? (
        <p className="ld-empty" role="alert">We couldn&apos;t load the activity log just now. Please refresh to try again.</p>
      ) : lines.length ? (
        <ol className="ld-log">
          {lines.map((a) => <li key={a.id}><time dateTime={a.at}>{fmtTime(a.at)}</time><span>{a.text}</span></li>)}
        </ol>
      ) : (
        <p className="ld-empty">Role changes, removed accounts and page switches will be listed here, newest first.</p>
      )}
    </section>
  );
}
