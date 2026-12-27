/* Community Leader dashboard: overview, members (with role changes and removals), page switches and the
   activity log. Takes plain props so it can be checked with fixture data; app/leaders/page.tsx loads them. */
import type { ActivityLine, MemberList, MemberQuery, Overview as Counts, PageSwitch } from "@/lib/leaders";
import { ActivityLog } from "./ActivityLog";
import { MembersTable } from "./MembersTable";
import { Overview } from "./Overview";
import { PageSwitches } from "./PageSwitches";
import { MEMBER_SLUGS } from "@/lib/pages";
import { SectionSwitches } from "@/components/admin/SectionSwitches";

export function LeaderDashboard({ counts, list, query, pages, activity, viewerId }: {
  counts: Counts | null; list: MemberList; query: MemberQuery; pages: PageSwitch[] | null; activity: ActivityLine[] | null; viewerId: string;
}) {
  return (
    <section className="ld">
      <div className="wrap">
        <h1 className="page-title">Community Leader dashboard</h1>
        <p className="page-lede">Give members a role, switch pages on or off, and see every change that was made.</p>
        <Overview counts={counts} />
        <div className="ld-grid">
          <MembersTable list={list} query={query} basePath="/leaders" viewerId={viewerId} leaderCount={counts?.leaders ?? 0} />
          <div className="ld-pair">
            <div style={{ display: "grid", gap: 20, alignContent: "start", minWidth: 0 }}><PageSwitches pages={pages && pages.filter((p) => !(MEMBER_SLUGS as readonly string[]).includes(p.slug))} /><SectionSwitches /></div>
            <ActivityLog lines={activity} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Shown instead of the dashboard (and the admin area) until the authenticator code has been entered in the last 12 hours. */
export function StaffGate({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="ld">
      <div className="wrap">
        <h1 className="page-title">{title}</h1>
        <p className="page-lede">Member details are private, so this area asks for a code from your authenticator app every 12 hours.</p>
        <div className="ld-gate">{children}</div>
      </div>
    </section>
  );
}
