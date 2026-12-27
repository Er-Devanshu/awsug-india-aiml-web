/* Shared frame for /admin and /leaders (and their sample previews): app-sized title, one plain line, tabs as links
   (each tab has its own address and works without JavaScript), then the tab's content. Uses the member dashboard's
   look (member.css, member-dash.css) plus team.css. */
import Link from "next/link";

export type TeamTab = { key: string; label: string };

export function TeamFrame({ title, sub, tabs, current, hrefFor, banner, children }: {
  title: string; sub: string; tabs: TeamTab[]; current: string; hrefFor: (key: string) => string; banner?: React.ReactNode; children: React.ReactNode;
}) {
  return (
    <div className="md mx tm">
      <div className="mx-wrap tm-wrap">
        {banner}
        <header className="mx-head">
          <h1>{title}</h1>
          <p className="mx-head-sub">{sub}</p>
        </header>
        <nav className="tm-tabs" aria-label={`${title} sections`}>
          <ul>
            {tabs.map((t) => (
              <li key={t.key}><Link href={hrefFor(t.key)} aria-current={t.key === current ? "page" : undefined}>{t.label}</Link></li>
            ))}
          </ul>
        </nav>
        {children}
      </div>
    </div>
  );
}

/** Builds tab links: the first tab has no ?tab=, and `keep` (e.g. the preview's ?as=) stays on every link. */
export function tabHref(base: string, first: string, keep: Record<string, string> = {}) {
  return (key: string) => {
    const q = new URLSearchParams(keep);
    if (key !== first) q.set("tab", key);
    const s = q.toString();
    return s ? `${base}?${s}` : base;
  };
}

export function pickTab<T extends string>(v: string | string[] | undefined, keys: readonly T[]): T {
  const s = Array.isArray(v) ? v[0] : v;
  return (keys as readonly string[]).includes(s ?? "") ? (s as T) : keys[0];
}
