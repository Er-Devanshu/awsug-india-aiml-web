/* The member list for /leaders and /admin: search, role filter, paging and the table. Server-rendered from plain
   props. With `readOnly` (the admin area) there are no role or removal controls. */
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { listHref, ROLE_LABEL, ROLES, showingText, type MemberList, type MemberQuery, type Role } from "@/lib/leaders";
import { MemberActions } from "./MemberActions";

const TZ = "Asia/Kolkata";
export const fmtDay = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: TZ }) : "Not yet";
export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: TZ });

const PLURAL: Record<string, string> = { member: "Members", admin: "Admins", leader: "Community Leaders", super_admin: "Super admins" };

export function MembersTable({ list, query, basePath, readOnly = false, viewerId, viewerRole = "member", superCount = 0, keep = {} }: {
  list: MemberList; query: MemberQuery; basePath: string; readOnly?: boolean; viewerId?: string; viewerRole?: Role; superCount?: number;
  /** Query values every link and the search form keep, e.g. { tab: "members" }. */
  keep?: Record<string, string>;
}) {
  const { members, info, failed } = list;
  const filtered = !!(query.q || query.role);
  const prev = info.page > 1 ? listHref(basePath, { ...query, page: Math.min(info.page, info.pages) - 1 }, keep) : null;
  const next = info.page < info.pages ? listHref(basePath, { ...query, page: info.page + 1 }, keep) : null;

  return (
    <section className="ld-card" aria-labelledby="ld-members-h">
      <header className="ld-head">
        <h2 id="ld-members-h">Members</h2>
      </header>

      <form className="ld-filter" method="get" action={basePath} role="search" aria-label="Find members">
        {Object.entries(keep).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        <label className="ld-search">
          <Icon name="search" className="size-[16px]" />
          <span className="sr-only">Search by name, username or email</span>
          <input type="search" name="q" defaultValue={query.q} placeholder="Name, username or email" maxLength={80} />
        </label>
        <label className="ld-select">
          <span>Role</span>
          <select name="role" defaultValue={query.role ?? ""}>
            <option value="">Everyone</option>
            {ROLES.map((r) => <option key={r} value={r}>{PLURAL[r]}</option>)}
          </select>
        </label>
        <button type="submit" className="btn btn-ghost ld-btn">Search</button>
        {filtered && <Link href={listHref(basePath, { q: "", role: null, page: 1 }, keep)} className="ld-link">Clear</Link>}
      </form>

      {failed ? (
        <p className="ld-empty" role="alert">We couldn&apos;t load the member list just now. Please refresh the page to try again.</p>
      ) : members.length ? (
        <>
          <p className="ld-sub" aria-live="polite">{showingText(info)}</p>
          <div className="ld-table-wrap">
            <table className="ld-table">
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">Email</th>
                  <th scope="col">Role</th>
                  <th scope="col">Joined</th>
                  <th scope="col">Last active</th>
                  {!readOnly && <th scope="col"><span className="sr-only">Remove account</span></th>}
                </tr>
              </thead>
              <tbody>
                {members.map((m) => (
                  <tr key={m.id}>
                    <th scope="row"><b>{m.fullName}</b>{m.role === "super_admin" && <span className="ld-badge">Super admin</span>}{m.username && <span className="ld-user">@{m.username}</span>}</th>
                    <td className="ld-email">{m.email}</td>
                    {readOnly ? (
                      <>
                        <td>{ROLE_LABEL[m.role]}</td>
                        <td>{fmtDay(m.joinedAt)}</td>
                        <td>{fmtDay(m.lastActiveAt)}</td>
                      </>
                    ) : (
                      <MemberActions member={m} isSelf={m.id === viewerId} viewerRole={viewerRole} superCount={superCount}
                        joined={fmtDay(m.joinedAt)} lastActive={fmtDay(m.lastActiveAt)} />
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : info.total > 0 ? (
        <p className="ld-empty">There are no members on this page. <Link href={listHref(basePath, { ...query, page: 1 })} className="ld-link">Go to the first page</Link></p>
      ) : (
        <p className="ld-empty">{filtered ? "No member matches that search." : "No members yet. People appear here after they sign in for the first time."}</p>
      )}

      {!failed && info.pages > 1 && (
        <nav className="ld-pager" aria-label="Member list pages">
          {prev ? <Link href={prev} className="btn btn-ghost ld-btn" rel="prev">Previous</Link> : <span className="btn btn-ghost ld-btn" aria-disabled="true">Previous</span>}
          <span className="ld-sub">Page {Math.min(info.page, info.pages)} of {info.pages}</span>
          {next ? <Link href={next} className="btn btn-ghost ld-btn" rel="next">Next</Link> : <span className="btn btn-ghost ld-btn" aria-disabled="true">Next</span>}
        </nav>
      )}
    </section>
  );
}
