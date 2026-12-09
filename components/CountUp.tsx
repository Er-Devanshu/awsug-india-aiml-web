"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Counts from 0 to `to` once, when first scrolled into view, then shows `text` (the formatted value, e.g. "3K+").
 * The server and reduced-motion users get `text` straight away. StrictMode-safe: cleanup always lands on `text`.
 */
export function CountUp({ to, text, decimals = 0 }: { to: number; text: string; decimals?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState<number | null>(null); // null = show the final text

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let started = false;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || started) return;
      started = true;
      io.disconnect();
      let t0 = 0;
      const f = 10 ** decimals;
      const step = (t: number) => {
        if (!t0) t0 = t;
        const p = Math.min((t - t0) / 1400, 1);
        if (p < 1) {
          setN(Math.round(to * (1 - Math.pow(1 - p, 3)) * f) / f);
          raf = requestAnimationFrame(step);
        } else setN(null);
      };
      // Stay on the final text until the first frame actually runs (e.g. background tabs).
      raf = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      setN(null);
    };
  }, [to, decimals]);

  return (
    <span ref={ref}>
      {n === null ? text : n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
    </span>
  );
}
