"use client";
/* The phone "More" sheet: a native modal <dialog> (focus stays inside, Escape closes, focus goes back to the More
   button). Closes on a tap outside the panel and after following a link. */
import { useEffect, useRef } from "react";
import { NavItem, SignOut } from "./NavItem";
import { ShellIcon } from "./ShellIcon";
import { isCurrent, linkHref, type ShellLink } from "./nav";

export function MoreSheet({ open, onClose, links, path, preview, annDot, returnTo }: {
  open: boolean; onClose: () => void; links: ShellLink[]; path: string; preview: boolean; annDot: boolean;
  returnTo: React.RefObject<HTMLButtonElement | null>;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const member = links.filter((l) => !l.team);
  const team = links.filter((l) => l.team);
  const row = (l: ShellLink) => {
    const href = linkHref(l.href, preview);
    return (
      <li key={l.key}>
        <NavItem link={l} href={href} current={href !== null && isCurrent(path, href, preview)}
          dot={l.key === "announcements" && annDot} onNavigate={onClose} className="ms-link ms-sheet-link" />
      </li>
    );
  };

  return (
    <dialog ref={ref} className="ms-sheet" aria-labelledby="ms-sheet-h"
      onClose={() => { onClose(); returnTo.current?.focus(); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ms-sheet-in">
        <div className="ms-sheet-top">
          <h2 id="ms-sheet-h" className="ms-sheet-h">More</h2>
          <button type="button" className="ms-sheet-x" onClick={onClose} aria-label="Close">
            <ShellIcon name="close" />
          </button>
        </div>
        {member.length > 0 && <ul className="ms-list">{member.map(row)}</ul>}
        {team.length > 0 && (
          <div className="ms-group">
            <h3 className="ms-group-h" id="ms-sheet-team-h">Team</h3>
            <ul className="ms-list" aria-labelledby="ms-sheet-team-h">{team.map(row)}</ul>
          </div>
        )}
        <div className="ms-sheet-foot"><SignOut preview={preview} className="ms-link ms-sheet-link" /></div>
      </div>
    </dialog>
  );
}
