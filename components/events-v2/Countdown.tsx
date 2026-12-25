"use client";
import { useEffect, useState } from "react";
import { phaseOf } from "./useNow";

const unit = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;
const two = (n: number) => String(n).padStart(2, "0");

/**
 * A live countdown to the next session: days, hours, minutes and seconds as fixed-width tiles that tick every second.
 * Under reduced motion it drops the seconds tile and updates once a minute. Screen readers get one sentence that
 * changes at most once a minute ("Starts in 22 days 3 hours 12 minutes"), never every second. When the start passes
 * it becomes "Happening now", then "This session has ended" (the page moves to the next session on its next refresh).
 * Before it runs in the browser it renders empty tiles of the same size, so nothing shifts.
 */
export function Countdown({ startsAt, endsAt }: { startsAt: string; endsAt?: string }) {
  const [now, setNow] = useState<number | null>(null);
  const [calm, setCalm] = useState(false);
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setCalm(still);
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, still ? 60_000 : 1000);
    return () => clearInterval(t);
  }, []);

  if (now !== null) {
    const phase = phaseOf({ startsAt, endsAt }, now);
    if (phase === "live") return <span className="evx-count evx-live">Happening now</span>;
    if (phase === "ended") return <span className="evx-count">This session has ended</span>;
  }

  const s = now === null ? null : Math.max(0, Math.floor((Date.parse(startsAt) - now) / 1000));
  const d = s === null ? null : Math.floor(s / 86_400);
  const h = s === null ? null : Math.floor(s / 3600) % 24;
  const m = s === null ? null : Math.floor(s / 60) % 60;
  const sec = s === null ? null : s % 60;
  const tiles: [number | null, string][] = [[d, "days"], [h, "hrs"], [m, "min"]];
  if (!calm) tiles.push([sec, "sec"]);
  const said = s === null ? "" : [d && unit(d, "day"), h && unit(h, "hour"), m && unit(m, "minute")].filter(Boolean).join(" ") || "less than a minute";

  return (
    <span className="evx-count evx-tiles-wrap">
      <span className="evx-tiles" aria-hidden="true">
        {tiles.map(([n, label]) => (
          <span key={label} className="evx-tile">
            <b className="evx-tile-n">{n === null ? "--" : two(n)}</b>
            <span className="evx-tile-l">{label}</span>
          </span>
        ))}
      </span>
      {s !== null && <span className="sr-only">Starts in {said}</span>}
    </span>
  );
}
