"use client";
import { useEffect, useRef, useState } from "react";

/** Fades and lifts its children in once when scrolled into view. With `pauseOffscreen`, adds .is-off while out of view. */
export function Reveal({ children, className = "", delay = 0, pauseOffscreen = false }: { children: React.ReactNode; className?: string; delay?: number; pauseOffscreen?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [off, setOff] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    // optionally keep watching, so looping animations inside can pause while scrolled away (.is-off in CSS)
    const watch = pauseOffscreen ? new IntersectionObserver(([e]) => setOff(!e.isIntersecting)) : null;
    watch?.observe(el);
    return () => {
      io.disconnect();
      watch?.disconnect();
    };
  }, [pauseOffscreen]);

  return (
    <div ref={ref} className={`reveal ${shown ? "in" : ""} ${off ? "is-off" : ""} ${className}`} style={{ "--rd": `${delay}ms` } as React.CSSProperties}>
      {children}
    </div>
  );
}
