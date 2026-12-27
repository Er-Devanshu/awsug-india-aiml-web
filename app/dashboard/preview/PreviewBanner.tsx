/* The banner on every preview page: says plainly that the data is a sample, links to each sample page, and on the
   dashboard sample also switches between sample members. */
import Link from "next/link";
import { PERSONA_LABEL, PERSONAS, type Persona } from "./sample";

const PAGES = [
  { href: "/dashboard/preview", label: "Dashboard" },
  { href: "/dashboard/preview/announcements", label: "Announcements" },
  { href: "/dashboard/preview/learnings", label: "Learnings" },
  { href: "/dashboard/preview/ranking", label: "Ranking" },
  { href: "/dashboard/preview/profile", label: "Profile" },
];

export function PreviewBanner({ current, persona }: { current: string; persona?: Persona }) {
  return (
    <div className="md-banner" role="note">
      <p><strong>Preview with sample data.</strong> These numbers are not real.</p>
      <nav aria-label="Sample pages">
        <ul>
          {PAGES.map((p) => (
            <li key={p.href}><Link href={p.href} aria-current={p.href === current ? "page" : undefined}>{p.label}</Link></li>
          ))}
        </ul>
      </nav>
      {persona && (
        <nav aria-label="Sample members">
          <ul>
            {PERSONAS.map((p) => (
              <li key={p}>
                <Link href={p === "active" ? "/dashboard/preview" : `/dashboard/preview?persona=${p}`} aria-current={p === persona ? "page" : undefined}>{PERSONA_LABEL[p]}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
