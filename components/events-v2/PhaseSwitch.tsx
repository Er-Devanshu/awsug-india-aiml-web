"use client";
import type { ReactNode } from "react";
import { phaseOf, useNow } from "./useNow";

/**
 * Shows `soon` before the event starts, `live` while it runs and `ended` afterwards, checked every 30 seconds.
 * The server (and the first render) shows `soon`, as the page is only built for events that have not ended.
 */
export function PhaseSwitch({ e, soon, live = null, ended = null }: {
  e: { startsAt: string; endsAt?: string }; soon: ReactNode; live?: ReactNode; ended?: ReactNode;
}) {
  const now = useNow(30_000);
  const p = now === null ? "soon" : phaseOf(e, now);
  return <>{p === "soon" ? soon : p === "live" ? live : ended}</>;
}
