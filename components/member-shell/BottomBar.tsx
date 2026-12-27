"use client";
/* Phone and tablet (below 1024px) bottom bar. With four items or fewer (sign out included) all of them sit in the
   bar; with more, three favourites (Dashboard, Learnings, Quizzes when open) and More, which opens the sheet. */
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MoreSheet } from "./MoreSheet";
import { NavItem, SignOut } from "./NavItem";
import { ShellIcon } from "./ShellIcon";
import { isCurrent, linkHref, memberLinks, onPreviewPath, splitForBar, teamLinks, type ShellNav, type ShellUser } from "./nav";
import { useAnnouncementDot } from "./useAnnouncementDot";

/** Labels too long for a phone-bar slot: shown short here only; the full name stays the accessible name. */
const BAR_SHORT: Record<string, string> = { announcements: "News" };

export function BottomBar({ user, nav, latestAnnouncementAt, preview = false }: {
  user: ShellUser; nav: ShellNav; latestAnnouncementAt: string | null; preview?: boolean;
}) {
  const path = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const moreBtn = useRef<HTMLButtonElement>(null);
  const annHref = linkHref("/dashboard/announcements", preview) ?? "";
  const dot = useAnnouncementDot(latestAnnouncementAt, isCurrent(path, annHref, preview));
  useEffect(() => { setOpen(false); }, [path]);
  if (!preview && onPreviewPath(path)) return null;

  const { bar, more, signOutInBar } = splitForBar([...memberLinks(nav), ...teamLinks(user.role)]);
  const moreDot = dot && more.some((l) => l.key === "announcements");
  const moreCurrent = more.some((l) => { const h = linkHref(l.href, preview); return h !== null && isCurrent(path, h, preview); });

  return (
    <nav className="ms-bar" aria-label="Member pages">
      <ul className="ms-bar-list" style={{ ["--n" as string]: bar.length + 1 }}>
        {bar.map((l) => {
          const href = linkHref(l.href, preview);
          return (
            <li key={l.key}>
              <NavItem link={l} href={href} current={href !== null && isCurrent(path, href, preview)}
                dot={l.key === "announcements" && dot} className="ms-bar-link" short={BAR_SHORT[l.key]} />
            </li>
          );
        })}
        <li>
          {signOutInBar ? <SignOut preview={preview} className="ms-bar-link" /> : (
            <button ref={moreBtn} type="button" className="ms-bar-link" aria-haspopup="dialog" aria-expanded={open}
              data-current={moreCurrent || undefined} onClick={() => setOpen(true)}>
              <span className="ms-ic-wrap"><ShellIcon name="more" />{moreDot && <span className="ms-dot" aria-hidden="true" />}</span>
              <span className="ms-label">More{moreDot && <span className="ms-sr">, new announcement</span>}</span>
            </button>
          )}
        </li>
      </ul>
      {!signOutInBar && (
        <MoreSheet open={open} onClose={() => setOpen(false)} links={more} path={path} preview={preview} annDot={dot} returnTo={moreBtn} />
      )}
    </nav>
  );
}
