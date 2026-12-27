"use client";
/* The card at the top of the profile: photo (or first letter) in the site's hexagon, name, @username, role, level and
   when the person joined. It shows what is being typed below, so it changes as they edit. */
import { ROLE_LABEL, type Role } from "@/lib/leaders";
import { hexPoints, initials } from "./parts";

/** "Joined December 2026", or null when the date is missing or odd. Fixed to India time so server and browser agree. */
export function joinedText(createdAt: string | null | undefined): string | null {
  if (!createdAt) return null;
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return null;
  return `Joined ${new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(d)}`;
}

export function ProfileCard({ name, username, role, level, createdAt, avatarUrl }: {
  name: string; username: string; role: Role; level: number | null; createdAt?: string | null; avatarUrl: string | null;
}) {
  const shown = name.trim() || "Your name";
  const joined = joinedText(createdAt);
  return (
    <div className="pf-idcard">
      <div className="pf-avatar" aria-hidden="true">
        <div className="pf-avatar-in">
          {avatarUrl
            // A plain img: photos come from different sign-in providers, so their hosts vary.
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={avatarUrl} alt="" width={112} height={128} referrerPolicy="no-referrer" />
            : <span>{initials(name)}</span>}
        </div>
      </div>
      <div className="pf-id-body">
        <p className="pf-id-name">{shown}</p>
        <p className="pf-id-user">{username.trim() ? `@${username.trim()}` : "No username yet"}</p>
        <ul className="pf-id-tags">
          <li className="pf-tag">{ROLE_LABEL[role]}</li>
          {level !== null && (
            <li className="pf-tag pf-tag-level">
              <svg viewBox="0 0 24 26" aria-hidden="true" className="pf-tag-hex"><polygon points={hexPoints(12, 13, 11)} /></svg>
              Level {level}
            </li>
          )}
          {joined && <li className="pf-tag pf-tag-quiet">{joined}</li>}
        </ul>
      </div>
    </div>
  );
}
