/* /dashboard/announcements body: pinned first, then newest. Plain props so the preview can show sample data. */
import type { Announcement } from "@/lib/content";
import { AnnouncementCard } from "./AnnouncementCard";
import { EmptyHex } from "./PageFrame";

export function AnnouncementsView({ items, failed = false }: { items: Announcement[]; failed?: boolean }) {
  if (failed) return <p className="md-notice" role="status">We couldn&apos;t load announcements just now. Please refresh in a moment.</p>;
  if (items.length === 0) return <p className="md-empty mp-empty"><EmptyHex />No announcements yet. News from the team will show here.</p>;
  return (
    <div className="mp-anns">
      {items.map((a) => <AnnouncementCard key={a.id} a={a} />)}
    </div>
  );
}
