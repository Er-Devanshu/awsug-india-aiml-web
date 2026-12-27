/* Member home (/dashboard): greeting, profile details, notifications, what comes next, and links for admins and leaders.
   Takes plain props so it can be shown with sample data. */
import Link from "next/link";
import { ROLE_LABEL, type Role } from "@/lib/leaders";
import { NotificationsList, type Notice } from "./NotificationsList";

const NEXT = [
  { title: "Learning", text: "Links to AWS Builder Center and AWS Skill Builder, picked by our admins." },
  { title: "Quizzes", text: "A new quiz every two weeks. Each one earns you points." },
  { title: "Challenges", text: "Monthly challenges, each with its own ranking." },
];

export function MemberHome({ firstName, role, filled, total, notices, promoFailed = false }: {
  firstName: string; role: Role; filled: number; total: number; notices: Notice[]; promoFailed?: boolean;
}) {
  const links = [
    ...(role === "leader" ? [{ href: "/leaders", title: "Community Leader dashboard", text: "Roles, member pages and the activity log.", cta: "Open the leader dashboard" }] : []),
    ...(role === "admin" || role === "leader" ? [{ href: "/admin", title: "Admin dashboard", text: "The tools you use as an admin.", cta: "Open the admin dashboard" }] : []),
  ];
  const pct = total ? Math.round((filled / total) * 100) : 0;

  return (
    <section className="db">
      <div className="wrap db-wrap">
        <div className="db-top">
          <div>
            <h1 className="page-title db-title">Hello, {firstName}</h1>
            <p className="page-lede">You are signed in as a <strong>{ROLE_LABEL[role]}</strong>.</p>
          </div>
          <form action="/auth/signout" method="post">
            <button type="submit" className="btn btn-ghost">Sign out</button>
          </form>
        </div>

        {promoFailed && (
          <p className="au-error db-note" role="status">You&apos;re all set up, but we couldn&apos;t save your choice about news emails. You can turn it on in your <Link href="/dashboard/profile">profile</Link>.</p>
        )}
        <div className="db-grid">
          <section className="db-card" aria-labelledby="db-profile-h">
            <h2 id="db-profile-h">Your profile</h2>
            <p className="db-sub">{filled} of {total} details added</p>
            <div className="db-bar" role="progressbar" aria-label="Profile details added" aria-valuemin={0} aria-valuemax={total} aria-valuenow={filled} aria-valuetext={`${filled} of ${total} details added`}>
              <span style={{ width: `${pct}%` }} />
            </div>
            <p className="db-text">{filled < total ? "You can add your city, what you do, your AWS experience, topics you like, your LinkedIn and a photo." : "All your details are added. Thank you."}</p>
            <Link href="/dashboard/profile" className="btn btn-ghost">{filled < total ? "Add your details" : "Edit your profile"}</Link>
          </section>

          {links.map((l) => (
            <section key={l.href} className="db-card db-role" aria-labelledby={`db-l-${l.href.slice(1)}`}>
              <h2 id={`db-l-${l.href.slice(1)}`}>{l.title}</h2>
              <p className="db-text">{l.text}</p>
              <Link href={l.href} className="btn btn-hero">{l.cta}</Link>
            </section>
          ))}

          <NotificationsList notices={notices} />
        </div>

        <h2 className="db-h2">What comes next</h2>
        <ul className="db-next">
          {NEXT.map((n) => (
            <li key={n.title} className="db-card">
              <h3>{n.title}</h3>
              <p className="db-text">{n.text}</p>
              <p className="db-sub">This will appear here once it opens.</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
