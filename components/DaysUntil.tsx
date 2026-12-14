"use client";
import { useEffect, useState } from "react";

/** "in N days" / "today" / "tomorrow", computed in the browser so it never goes stale. Counts days in IST, like the dates on the page. Nothing once the day has passed. */
export function DaysUntil({ iso }: { iso: string }) {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const day = (ms: number) => Math.floor((ms + 330 * 60_000) / 86_400_000);
    const n = day(Date.parse(iso)) - day(Date.now());
    setLabel(n < 0 ? null : n === 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`);
  }, [iso]);
  return label ? <> · {label}</> : null;
}
