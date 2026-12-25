"use client";
import type { ReactNode } from "react";
import { hasEnded } from "@/lib/when";
import { useNow } from "./useNow";

/**
 * The next session at the top of /events, without blank states. The server renders a feature for each upcoming event
 * (soonest first) and, only when there is none, the nothing-scheduled block. In the browser, events that have ended
 * (checked every minute) are skipped; when none is left, `empty` shows. Server HTML = nothing ended yet, so hydration matches.
 */
export function NextFeature({ events, features, empty }: { events: { startsAt: string; endsAt?: string }[]; features: ReactNode[]; empty: ReactNode }) {
  const now = useNow();
  const i = now === null ? 0 : events.findIndex((e) => !hasEnded(e, now));
  return <>{i < 0 || !features[i] ? empty : features[i]}</>;
}
