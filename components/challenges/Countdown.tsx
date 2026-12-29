"use client";
import { useEffect, useState } from "react";
import { challengeDay, countdownParts, countdownSentence, dayLabel } from "@/lib/challenges";

const two = (n: number) => String(n).padStart(2, "0");

/**
 * Time left until a challenge closes, as four fixed-width figures that change every second. Under reduced motion the
 * seconds go and it changes once a minute. Screen readers get one sentence, to the minute ("8 days 5 hours left"),
 * not the ticking figures. Under the figures, a bar shows how far through the challenge it is ("Day 7 of 14").
 * Before it runs in the browser it shows "--" in the same space, so nothing shifts.
 */
export function Countdown({ opensAt, closesAt }: { opensAt: string; closesAt: string }) {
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

  const p = now === null ? null : countdownParts(closesAt, now);
  const span = now === null ? null : challengeDay({ opensAt, closesAt }, now);
  if (p?.done) return <p className="chl-count chl-count--done">This challenge has closed</p>;
  const parts: [number | undefined, string][] = [[p?.days, "days"], [p?.hours, "hours"], [p?.minutes, "min"]];
  if (!calm) parts.push([p?.seconds, "sec"]);

  return (
    <div className="chl-count">
      <p className="chl-count-figs" aria-hidden="true">
        {parts.map(([n, label]) => (
          <span key={label} className="chl-fig"><b>{n === undefined ? "--" : two(n)}</b><span>{label}</span></span>
        ))}
      </p>
      <p className="sr-only">{p ? countdownSentence(p) : ""}</p>
      {span && (
        <div className="chl-span">
          <div className="chl-span-bar" aria-hidden="true"><span style={{ width: `${span.fraction * 100}%` }} /></div>
          <p className="chl-span-text"><span>Opened {dayLabel(opensAt)}</span><b>Day {span.day} of {span.total}</b></p>
        </div>
      )}
    </div>
  );
}
