"use client";
import { useEffect, useState } from "react";
export { phaseOf, type Phase } from "@/lib/events-v2";

/** The current time, read in the browser and again every `every` ms. `null` on the server and in the first render, so hydration matches. */
export function useNow(every = 60_000): number | null {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, every);
    return () => clearInterval(t);
  }, [every]);
  return now;
}
