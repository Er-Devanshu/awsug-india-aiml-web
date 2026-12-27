/* The admin area's sections as plain links (?tab=…), so they work without JavaScript and each has its own address.
   The current one is marked with aria-current. */
import Link from "next/link";

export const ADMIN_TABS = [
  { key: "members", label: "Members" },
  { key: "announcements", label: "Announcements" },
  { key: "learnings", label: "Learnings" },
  { key: "sections", label: "Sections" },
] as const;
export type AdminTab = (typeof ADMIN_TABS)[number]["key"];

export function parseAdminTab(v: string | string[] | undefined): AdminTab {
  const s = Array.isArray(v) ? v[0] : v;
  return ADMIN_TABS.find((t) => t.key === s)?.key ?? "members";
}

export function AdminTabs({ current }: { current: AdminTab }) {
  return (
    <nav className="adc-tabs" aria-label="Admin area">
      <ul>
        {ADMIN_TABS.map((t) => (
          <li key={t.key}>
            <Link href={t.key === "members" ? "/admin" : `/admin?tab=${t.key}`} aria-current={t.key === current ? "page" : undefined}>{t.label}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Title, lede and tabs for the content tabs (the Members tab uses AdminHome, which has the same top). */
export function AdminFrame({ current, lede, children }: { current: AdminTab; lede: string; children: React.ReactNode }) {
  return (
    <section className="ld">
      <div className="wrap">
        <h1 className="page-title">Admin area</h1>
        <p className="page-lede">{lede}</p>
        <AdminTabs current={current} />
        <div className="ld-grid">{children}</div>
      </div>
    </section>
  );
}
