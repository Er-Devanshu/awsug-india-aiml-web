/* Shared, plain helpers for the member shell (sidebar, phone bar, More sheet). No React, no server imports. */
import type { memberNav } from "@/lib/content";
import { canLead, isTeam, type Role } from "@/lib/leaders";

export type ShellNav = ReturnType<typeof memberNav>;
export type ShellUser = { name: string; username: string | null; avatarUrl: string | null; role: Role; level: number | null };

/** One link in the shell. `team` links (Admin, Leaders) have no preview twin. */
export type ShellLink = { key: string; label: string; href: string; icon: string; team?: boolean };

export const ICON: Record<string, string> = {
  dashboard: "layers", announcements: "mic", learnings: "book", quizzes: "brain", challenges: "target",
  blogs: "spark", ranking: "chart", profile: "users", admin: "shield", leaders: "star", super: "crown",
};

export const PROFILE_HREF = "/dashboard/profile";
export const PREVIEW_BASE = "/dashboard/preview";
export const ANN_SEEN_KEY = "md-ann-seen";
export const SIDEBAR_KEY = "md-sidebar";

/** Member links: the open sections then My profile. */
export function memberLinks(nav: ShellNav): ShellLink[] {
  return [
    ...nav.map((p) => ({ key: p.key, label: p.label, href: p.href, icon: ICON[p.key] ?? "layers" })),
    { key: "profile", label: "My profile", href: PROFILE_HREF, icon: ICON.profile },
  ];
}

/** Team links by role: admins get Admin; Community Leaders get Admin and Leaders; Super admins also get Super admin. */
export function teamLinks(role: Role): ShellLink[] {
  if (!isTeam(role)) return [];
  const out: ShellLink[] = [{ key: "admin", label: "Admin", href: "/admin", icon: ICON.admin, team: true }];
  if (canLead(role)) out.push({ key: "leaders", label: "Leaders", href: "/leaders", icon: ICON.leaders, team: true });
  if (role === "super_admin") out.push({ key: "super", label: "Super admin", href: "/super", icon: ICON.super, team: true });
  return out;
}

/** In the preview, /dashboard/x becomes /dashboard/preview/x. Team links have no preview twin → null. */
export function linkHref(href: string, preview: boolean): string | null {
  if (!preview) return href;
  if (href === "/dashboard" || href.startsWith("/dashboard/")) return PREVIEW_BASE + href.slice("/dashboard".length);
  return null;
}

/** Is `href` the page being shown? The dashboard home matches exactly; the others also match their sub-pages. */
export function isCurrent(path: string, href: string, preview: boolean): boolean {
  const home = preview ? PREVIEW_BASE : "/dashboard";
  if (href === home) return path === home;
  return path === href || path.startsWith(href + "/");
}

/** Is the shell drawn by the dashboard layout on a preview page (which draws its own)? */
export const onPreviewPath = (path: string) => path === PREVIEW_BASE || path.startsWith(PREVIEW_BASE + "/");

/** True when an announcement newer than the last visit to the announcements page exists. */
export function hasNewAnnouncement(latest: string | null, seen: string | null): boolean {
  if (!latest) return false;
  const l = Date.parse(latest);
  if (Number.isNaN(l)) return false;
  const s = seen ? Date.parse(seen) : NaN;
  return Number.isNaN(s) || l > s;
}

/** Phone bar: every item when there are at most 4 (sign out included), else 3 favourites and More. */
export function splitForBar(links: ShellLink[]): { bar: ShellLink[]; more: ShellLink[]; signOutInBar: boolean } {
  if (links.length + 1 <= 4) return { bar: links, more: [], signOutInBar: true };
  const pref = ["dashboard", "learnings", "quizzes"];
  const ordered = [
    ...pref.map((k) => links.find((l) => l.key === k)).filter((l): l is ShellLink => !!l),
    ...links.filter((l) => !pref.includes(l.key) && !l.team && l.key !== "profile"),
  ];
  const bar = ordered.slice(0, 3);
  return { bar, more: links.filter((l) => !bar.includes(l)), signOutInBar: false };
}

/** Runs before first paint (inline script in ShellFrame): applies the saved collapsed sidebar without a jump. */
export const SIDEBAR_SCRIPT = `try{if(localStorage.getItem("${SIDEBAR_KEY}")==="collapsed")document.documentElement.setAttribute("data-md-sidebar","collapsed")}catch(e){}`;
