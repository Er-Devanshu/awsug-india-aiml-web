"use client";
import { useEffect, useRef } from "react";

/**
 * Wraps the About goals so their looping drawings run only while seen: adds .avg-paused (animation-play-state: paused,
 * in app/styles/about.css) while the list is off screen or the tab is hidden. Starts paused until the observer reports.
 */
export function GoalMotion({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let seen = false;
    const sync = () => el.classList.toggle("avg-paused", !seen || document.hidden);
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; sync(); });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);
  return <div ref={ref} className="avg-motion avg-paused">{children}</div>;
}
