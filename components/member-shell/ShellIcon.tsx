/* Line icons for the shell: the site's Icon set plus three the shell needs (collapse, sign out, more). */
import { Icon } from "@/components/Icon";

const own: Record<string, React.ReactNode> = {
  collapse: <path d="M14.5 6.5 9 12l5.5 5.5M4 4v16" />,
  signout: (<><path d="M14 4.5H6.5a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2H14" /><path d="M10.5 12H20M16.5 8l4 4-4 4" /></>),
  more: (<><circle cx="5.5" cy="12" r="1.4" /><circle cx="12" cy="12" r="1.4" /><circle cx="18.5" cy="12" r="1.4" /></>),
};

export function ShellIcon({ name, className = "ms-ic" }: { name: string; className?: string }) {
  if (!own[name]) return <Icon name={name} className={className} />;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {own[name]}
    </svg>
  );
}

/** The member's photo, or their initial, in the site's hexagon. Decorative: the name is always next to it. */
export function ShellAvatar({ name, avatarUrl }: { name: string; avatarUrl: string | null }) {
  const initial = (name.trim()[0] ?? "?").toUpperCase();
  return (
    <span className="ms-av" aria-hidden="true">
      <span className="ms-av-in">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {avatarUrl ? <img src={avatarUrl} alt="" width={40} height={46} referrerPolicy="no-referrer" /> : <span>{initial}</span>}
      </span>
    </span>
  );
}
