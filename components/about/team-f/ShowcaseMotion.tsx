"use client";
import { useEffect, useRef, useState } from "react";

/**
 * The showcase's frame: a Pause button for the slow background motion (brush drift, the figures' breathing), and depth under
 * the pointer: --px / --py move the person and the card's back a few pixels apart (translate only). Hover, or a tap on touch
 * screens, brings the person forward; the photo is drawn large and only ever scaled down, so it stays sharp.
 * Under reduced motion there is no motion, no depth and no button: a still pop-out. Without JavaScript the CSS motion still runs gently.
 */
export function ShowcaseMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setStill(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  /* On touch screens a tap brings that person forward (the same pop-out as hover); a second tap, or a tap elsewhere, sends them back. */
  useEffect(() => {
    const el = root.current;
    if (!el || still || paused || window.matchMedia("(hover: hover)").matches) return;
    const click = (e: MouseEvent) => {
      const t = e.target as Element;
      if (t.closest("a, button")) return;
      const card = t.closest<HTMLElement>("[data-tf-card]");
      el.querySelectorAll(".is-pop").forEach((c) => { if (c !== card) c.classList.remove("is-pop"); });
      card?.classList.toggle("is-pop");
    };
    el.addEventListener("click", click);
    return () => { el.removeEventListener("click", click); el.querySelectorAll(".is-pop").forEach((c) => c.classList.remove("is-pop")); };
  }, [still, paused]);

  useEffect(() => {
    const el = root.current;
    if (!el || still || paused || !window.matchMedia("(hover: hover)").matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      const card = (e.target as Element).closest<HTMLElement>("[data-tf-card]");
      if (!card) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--px", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        card.style.setProperty("--py", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    };
    const leave = (e: PointerEvent) => {
      const card = (e.target as Element).closest<HTMLElement>("[data-tf-card]");
      if (card && !card.contains(e.relatedTarget as Node)) { card.style.removeProperty("--px"); card.style.removeProperty("--py"); }
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerout", leave);
    return () => { cancelAnimationFrame(frame); el.removeEventListener("pointermove", move); el.removeEventListener("pointerout", leave); };
  }, [still, paused]);

  return (
    <section ref={root} className={`tf${paused ? " tf-paused" : ""}`} aria-labelledby="tf-title">
      {!still && (
        <button type="button" className="tf-pause" aria-pressed={paused} onClick={() => setPaused((v) => !v)}>
          {paused
            ? <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11a1 1 0 0 0 1.5.86l9-5.5a1 1 0 0 0 0-1.72l-9-5.5A1 1 0 0 0 4 2.5z" /></svg>
            : <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.5" height="12" rx="1" /><rect x="9.5" y="2" width="3.5" height="12" rx="1" /></svg>}
          <span>{paused ? "Play" : "Pause"}<span className="sr-only"> background motion</span></span>
        </button>
      )}
      {children}
    </section>
  );
}
