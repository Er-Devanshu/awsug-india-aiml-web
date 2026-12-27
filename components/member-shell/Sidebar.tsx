"use client";
/* Desktop (1024px and up) sidebar: user block, member links, Team group, Sign out. Collapsible to icons; the choice
   is kept per browser (localStorage "md-sidebar") and applied before paint by ShellFrame's inline script, via
   data-md-sidebar on <html>. Collapsed labels show as a tooltip on hover and keyboard focus. */
import { ROLE_LABEL } from "@/lib/leaders";
import { useLayoutEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { NavItem, SignOut } from "./NavItem";
import { ShellAvatar, ShellIcon } from "./ShellIcon";
import { isCurrent, linkHref, memberLinks, onPreviewPath, SIDEBAR_KEY, teamLinks, type ShellNav, type ShellUser } from "./nav";
import { useAnnouncementDot } from "./useAnnouncementDot";

export function Sidebar({ user, nav, latestAnnouncementAt, preview = false }: {
  user: ShellUser; nav: ShellNav; latestAnnouncementAt: string | null; preview?: boolean;
}) {
  const path = usePathname() ?? "";
  const [collapsed, setCollapsed] = useState(false);
  // Also covers client-side arrivals, where the inline script in ShellFrame doesn't run.
  useLayoutEffect(() => {
    let saved = false;
    try { saved = localStorage.getItem(SIDEBAR_KEY) === "collapsed"; } catch { /* storage blocked: stay open */ }
    if (saved) document.documentElement.setAttribute("data-md-sidebar", "collapsed");
    else document.documentElement.removeAttribute("data-md-sidebar");
    setCollapsed(saved);
  }, []);

  const annHref = linkHref("/dashboard/announcements", preview) ?? "";
  const dot = useAnnouncementDot(latestAnnouncementAt, isCurrent(path, annHref, preview));
  // On a preview page the dashboard layout's own shell steps aside; the preview draws its own.
  if (!preview && onPreviewPath(path)) return null;

  const toggle = () => {
    const next = !collapsed;
    const root = document.documentElement;
    root.setAttribute("data-ms-anim", ""); // animate only when the visitor asks, never on first paint
    if (next) root.setAttribute("data-md-sidebar", "collapsed");
    else root.removeAttribute("data-md-sidebar");
    try { localStorage.setItem(SIDEBAR_KEY, next ? "collapsed" : "open"); } catch { /* fine: this visit only */ }
    setCollapsed(next);
  };

  const team = teamLinks(user.role);
  const item = (l: ReturnType<typeof memberLinks>[number]) => {
    const href = linkHref(l.href, preview);
    return (
      <li key={l.key}>
        <NavItem link={l} href={href} current={href !== null && isCurrent(path, href, preview)} dot={l.key === "announcements" && dot} />
      </li>
    );
  };

  return (
    <aside className="ms-side" aria-label="Member area">
      <div className="ms-side-in">
        <div className="ms-user">
          <ShellAvatar name={user.name} avatarUrl={user.avatarUrl} />
          <div className="ms-user-text ms-fold">
            <p className="ms-user-name">{user.name}</p>
            {user.username && <p className="ms-user-handle">@{user.username}</p>}
            {user.role !== "member"
              ? <p className="ms-level ms-role">{ROLE_LABEL[user.role]}</p>
              : user.level !== null && <p className="ms-level"><span aria-hidden="true" className="ms-level-hex" />Level {user.level}</p>}
          </div>
        </div>

        <nav className="ms-nav" aria-label="Member pages">
          <ul className="ms-list">{memberLinks(nav).map(item)}</ul>
          {team.length > 0 && (
            <div className="ms-group">
              <h2 className="ms-group-h" id="ms-team-h"><span className="ms-fold">Team</span></h2>
              <ul className="ms-list" aria-labelledby="ms-team-h">{team.map(item)}</ul>
            </div>
          )}
        </nav>

        <div className="ms-foot">
          <SignOut preview={preview} />
          <button type="button" className="ms-link ms-toggle" aria-expanded={!collapsed} onClick={toggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
            <span className="ms-ic-wrap"><ShellIcon name="collapse" /></span>
            <span className="ms-label" aria-hidden="true">{collapsed ? "Expand" : "Collapse"}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
