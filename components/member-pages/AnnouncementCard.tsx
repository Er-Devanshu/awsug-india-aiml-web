/* One announcement as members see it: title, date, plain-text body (blank lines make paragraphs; never HTML), an
   optional link button, and a small hexagon "Pinned" label. Also used by the admin preview if wanted. */
import Link from "next/link";
import type { Announcement } from "@/lib/content";
import { bodyParagraphs, linkKind, longDate } from "@/lib/member-pages";
import { hexPoints } from "./PageFrame";

export function PinnedLabel() {
  return (
    <span className="mp-pin">
      <svg viewBox="0 0 16 18" width="14" height="16" aria-hidden="true" focusable="false"><polygon points={hexPoints(8, 9, 7.5)} /></svg>
      Pinned
    </span>
  );
}

export function AnnouncementLink({ link, compact = false }: { link: string | null; compact?: boolean }) {
  const kind = linkKind(link);
  if (!kind || !link) return null;
  const cls = compact ? "mp-link" : "mdl-btn mdl-btn-main mp-btn";
  return kind === "internal"
    ? <Link href={link} className={cls}>Find out more</Link>
    : (
      <a href={link} className={cls} target="_blank" rel="noopener noreferrer">
        Find out more<span className="md-sr"> (opens in a new tab)</span>
      </a>
    );
}

export function AnnouncementCard({ a, headingLevel = 2 }: { a: Announcement; headingLevel?: 2 | 3 }) {
  const H = headingLevel === 2 ? "h2" : "h3";
  const iso = a.published_at ?? a.created_at;
  const id = `mp-a-${a.id}`;
  return (
    <article className={`md-card mp-ann${a.is_pinned ? " mp-ann-pinned" : ""}`} aria-labelledby={id}>
      <div className="mp-ann-meta">
        {a.is_pinned && <PinnedLabel />}
        {longDate(iso) && <time dateTime={iso}>{longDate(iso)}</time>}
      </div>
      <H id={id} className="mp-ann-h">{a.title}</H>
      <div className="mp-ann-body">
        {bodyParagraphs(a.body).map((lines, i) => (
          <p key={i}>{lines.map((l, j) => <span key={j}>{j > 0 && <br />}{l}</span>)}</p>
        ))}
      </div>
      {a.link && <div className="mp-ann-actions"><AnnouncementLink link={a.link} /></div>}
    </article>
  );
}
