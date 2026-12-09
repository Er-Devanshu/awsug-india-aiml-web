"use client";
import { useEffect, useState } from "react";

/** "in N days" / "today" / "tomorrow", computed in the browser so it never goes stale. */
export function DaysUntil({ iso }: { iso: string }) {
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    const day = (d: Date) => Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
    const n = Math.round((day(new Date(iso)) - day(new Date())) / 86_400_000);
    setLabel(n <= 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`);
  }, [iso]);
  return label ? <> · {label}</> : null;
}
