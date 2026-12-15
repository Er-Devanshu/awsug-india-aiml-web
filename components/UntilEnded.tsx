"use client";
import { useEffect, useState, type ReactNode } from "react";
import { hasEnded } from "@/lib/when";

/**
 * Shows its children until the event has ended, checked in the browser every minute. Home and /events are rebuilt
 * at most hourly, so without this a session that has just ended could still be shown as "Next up" for a while.
 */
export function UntilEnded({ e, children }: { e: { startsAt: string; endsAt?: string }; children: ReactNode }) {
  const [ended, setEnded] = useState(false);
  useEffect(() => {
    const check = () => setEnded(hasEnded(e, Date.now()));
    check();
    const t = setInterval(check, 60_000);
    return () => clearInterval(t);
  }, [e.startsAt, e.endsAt]);
  return ended ? null : children;
}
