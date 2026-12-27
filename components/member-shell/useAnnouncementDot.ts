"use client";
/* The small "new" dot on Announcements: shown when the newest published announcement is newer than the last visit
   to the announcements page (stored per browser in localStorage). Visiting that page stores now. */
import { useEffect, useState } from "react";
import { ANN_SEEN_KEY, hasNewAnnouncement } from "./nav";

export function useAnnouncementDot(latest: string | null, onAnnouncements: boolean): boolean {
  const [dot, setDot] = useState(false);
  useEffect(() => {
    let seen: string | null = null;
    try {
      if (onAnnouncements) localStorage.setItem(ANN_SEEN_KEY, new Date().toISOString());
      seen = localStorage.getItem(ANN_SEEN_KEY);
    } catch {
      // Storage blocked: no dot rather than a dot that never goes away.
      setDot(false);
      return;
    }
    setDot(!onAnnouncements && hasNewAnnouncement(latest, seen));
  }, [latest, onAnnouncements]);
  return dot;
}
