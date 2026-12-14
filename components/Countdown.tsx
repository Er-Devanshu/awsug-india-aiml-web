"use client";
import { useEffect, useState } from "react";
import { hasEnded } from "@/lib/when";

/** Live countdown to an event: days, hours, minutes, seconds, then "Happening now" and "This session has ended". Renders nothing until it runs in the browser. */
export function Countdown({ startsAt, endsAt }: { startsAt: string; endsAt?: string }) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Date.parse(startsAt) - Date.now()));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [startsAt]);
  if (left === null) return <div className="evp-count" aria-hidden="true" />;
  if (left === 0) return <div className="evp-count">{hasEnded({ startsAt, endsAt }, Date.now()) ? "This session has ended" : <span className="evp-live">Happening now</span>}</div>;
  const s = Math.floor(left / 1000);
  const parts: [number, string][] = [[Math.floor(s / 86400), "days"], [Math.floor(s / 3600) % 24, "hrs"], [Math.floor(s / 60) % 60, "min"], [s % 60, "sec"]];
  return (
    <div className="evp-count" role="timer" aria-label={`Starts in ${parts[0][0]} days ${parts[1][0]} hours`}>
      {parts.map(([n, l]) => (
        <span key={l}><b>{String(n).padStart(2, "0")}</b><small>{l}</small></span>
      ))}
    </div>
  );
}
