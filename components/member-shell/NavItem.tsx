/* One shell link (sidebar or More sheet) and the sign-out button. Plain components; the caller works out
   which page is current. In the preview, team links have no sample twin and show as plain, unavailable rows,
   and Sign out does nothing. */
import Link from "next/link";
import { ShellIcon } from "./ShellIcon";
import type { ShellLink } from "./nav";

export function NavItem({ link, href, current, dot = false, onNavigate, className = "ms-link", short }: {
  link: ShellLink; href: string | null; current: boolean; dot?: boolean; onNavigate?: () => void; className?: string;
  /** A shorter visible label (the phone bar); the full name stays the accessible name. */
  short?: string;
}) {
  const full = `${link.label}${dot ? ", new" : ""}`;
  const named = short ? { "aria-label": full } : {};
  const inner = (
    <>
      <span className="ms-ic-wrap">
        <ShellIcon name={link.icon} />
        {dot && <span className="ms-dot" aria-hidden="true" />}
      </span>
      <span className="ms-label">{short ?? link.label}{dot && !short && <span className="ms-sr">, new</span>}</span>
    </>
  );
  if (href === null) {
    return <span className={`${className} ms-link-off`} aria-disabled="true" title="Not part of the preview" {...named}>{inner}</span>;
  }
  return (
    <Link href={href} className={className} aria-current={current ? "page" : undefined} onClick={onNavigate} {...named}>
      {inner}
    </Link>
  );
}

export function SignOut({ preview, className = "ms-link" }: { preview: boolean; className?: string }) {
  const inner = (
    <>
      <span className="ms-ic-wrap"><ShellIcon name="signout" /></span>
      <span className="ms-label">Sign out</span>
    </>
  );
  if (preview) {
    return <button type="button" className={`${className} ms-link-off`} aria-disabled="true" title="Not part of the preview">{inner}</button>;
  }
  return (
    <form action="/auth/signout" method="post" className="ms-form">
      <button type="submit" className={className}>{inner}</button>
    </form>
  );
}
