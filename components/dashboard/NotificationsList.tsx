"use client";
/* The member's notifications, newest first, with "Mark as read". */
import Link from "next/link";
import { useActionState } from "react";
import { markAllNotificationsRead, markNotificationRead, type NoticeState } from "@/app/dashboard/actions";
import { safeLink } from "@/lib/profile";

export type Notice = { id: string | number; title: string; body: string | null; link: string | null; read_at: string | null; created_at: string };

const when = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

function ReadButton({ id }: { id: string | number }) {
  const [state, action, pending] = useActionState<NoticeState, FormData>(markNotificationRead, {});
  return (
    <form action={action} className="db-notice-act">
      <input type="hidden" name="id" value={String(id)} />
      <button type="submit" className="db-link-btn" disabled={pending}>{pending ? "Marking…" : "Mark as read"}</button>
      {state.error && <p className="au-error db-error" role="alert">{state.error}</p>}
    </form>
  );
}

export function NotificationsList({ notices }: { notices: Notice[] }) {
  const [state, readAll, pending] = useActionState<NoticeState, FormData>(markAllNotificationsRead, {});
  const unread = notices.filter((n) => !n.read_at).length;

  return (
    <section className="db-card db-notices" aria-labelledby="db-notices-h">
      <div className="db-head">
        <h2 id="db-notices-h">Notifications</h2>
        {unread > 1 && (
          <form action={readAll}>
            <button type="submit" className="db-link-btn" disabled={pending}>{pending ? "Marking…" : "Mark all as read"}</button>
          </form>
        )}
      </div>
      {state.error && <p className="au-error db-error" role="alert">{state.error}</p>}
      {notices.length === 0 ? (
        <p className="db-empty">You have no notifications yet. When there is news for you, it will show up here.</p>
      ) : (
        <ul className="db-notice-list">
          {notices.map((n) => {
            const href = safeLink(n.link);
            return (
              <li key={n.id} className={n.read_at ? "db-notice" : "db-notice db-unread"}>
                <div className="db-notice-text">
                  <p className="db-notice-title">
                    {!n.read_at && <span className="db-sr">Unread: </span>}
                    {href ? (href.startsWith("/") ? <Link href={href}>{n.title}</Link> : <a href={href} target="_blank" rel="noopener noreferrer">{n.title}</a>) : n.title}
                  </p>
                  {n.body && <p className="db-notice-body">{n.body}</p>}
                  <time dateTime={n.created_at}>{when(n.created_at)}</time>
                </div>
                {!n.read_at && <ReadButton id={n.id} />}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
