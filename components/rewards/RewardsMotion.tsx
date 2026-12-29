"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * The calm motion on /rewards, in one place, with one pause button:
 * - parts arrive as they scroll into view ([data-arrive] → .is-in; CSS fades and lifts them, transform and opacity);
 * - numbers count up once when first seen ([data-count]; the final number is in the HTML, so nothing shifts);
 * - panels tilt slightly under a mouse pointer ([data-tilt], at most 3deg, with perspective);
 * - the CSS loops (light waves, drifting gold pieces, breathing flames, the light on the level line) stop while
 *   paused (.rw-hold on the root) and off screen (.is-off per [data-loop] part).
 * Reduced motion: none of this runs (CSS also keeps everything still) and the pause button is hidden.
 */
export function RewardsMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState(false);
  const heldRef = useRef(false);
  heldRef.current = held;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.classList.add("rw-js");
    if (still) { el.querySelectorAll("[data-arrive]").forEach((n) => n.classList.add("is-in")); return; }

    /* Arrivals and count-up */
    const count = (n: HTMLElement) => {
      const to = Number(n.dataset.count);
      if (!Number.isFinite(to) || to <= 0) return;
      const t0 = performance.now(), dur = 900;
      const step = (t: number) => {
        const k = Math.min(1, (t - t0) / dur);
        n.textContent = String(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(step);
      };
      n.textContent = "0";
      requestAnimationFrame(step);
    };
    const seen = new IntersectionObserver((es) => {
      for (const e of es) {
        if (!e.isIntersecting) continue;
        const n = e.target as HTMLElement;
        n.classList.add("is-in");
        if (n.dataset.countWrap !== undefined) n.querySelectorAll<HTMLElement>("[data-count]").forEach(count);
        seen.unobserve(n);
      }
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    el.querySelectorAll("[data-arrive]").forEach((n) => seen.observe(n));

    /* Loops pause off screen */
    const loops = new IntersectionObserver((es) => { for (const e of es) e.target.classList.toggle("is-off", !e.isIntersecting); });
    el.querySelectorAll("[data-loop]").forEach((n) => loops.observe(n));
    const vis = () => el.classList.toggle("rw-hidden", document.hidden);
    document.addEventListener("visibilitychange", vis);

    /* Tilt under a mouse pointer */
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || heldRef.current) return;
      const p = (e.target as HTMLElement).closest<HTMLElement>("[data-tilt]");
      if (!p) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = p.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        p.style.transform = `perspective(1400px) rotateX(${(-y * 3).toFixed(2)}deg) rotateY(${(x * 3).toFixed(2)}deg)`;
      });
    };
    const onLeave = (e: PointerEvent) => {
      const p = (e.target as HTMLElement).closest?.<HTMLElement>("[data-tilt]");
      if (p && !p.contains(e.relatedTarget as Node)) p.style.transform = "";
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerout", onLeave);
    return () => {
      seen.disconnect(); loops.disconnect(); cancelAnimationFrame(raf);
      document.removeEventListener("visibilitychange", vis);
      el.removeEventListener("pointermove", onMove); el.removeEventListener("pointerout", onLeave);
    };
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    el.classList.toggle("rw-hold", held);
    if (held) el.querySelectorAll<HTMLElement>("[data-tilt]").forEach((p) => { p.style.transform = ""; });
  }, [held]);

  return (
    <div ref={root} className="rw">
      <button type="button" className="rw-pause" aria-pressed={held} aria-label="Pause the moving picture" title={held ? "Play" : "Pause"} onClick={() => setHeld((h) => !h)}>
        {held
          ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5z" /></svg>
          : <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1.2" /><rect x="9.4" y="2" width="3.6" height="12" rx="1.2" /></svg>}
      </button>
      {children}
    </div>
  );
}
