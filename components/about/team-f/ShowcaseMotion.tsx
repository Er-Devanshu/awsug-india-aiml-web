"use client";
import { useEffect, useRef, useState } from "react";

/**
 * The showcase's frame, around the slow background motion in CSS (brush drift, the figures' breathing): depth under
 * the pointer: --px / --py move the person and the card's back a few pixels apart (translate only). Hover, or a tap on touch
 * screens, brings the person forward; the photo is drawn large and only ever scaled down, so it stays sharp.
 * Under reduced motion there is no motion and no depth: a still pop-out. Without JavaScript the CSS motion still runs gently.
 */
export function ShowcaseMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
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
    if (!el || still || window.matchMedia("(hover: hover)").matches) return;
    const click = (e: MouseEvent) => {
      const t = e.target as Element;
      if (t.closest("a, button")) return;
      const card = t.closest<HTMLElement>("[data-tf-card]");
      el.querySelectorAll(".is-pop").forEach((c) => { if (c !== card) c.classList.remove("is-pop"); });
      card?.classList.toggle("is-pop");
    };
    el.addEventListener("click", click);
    return () => { el.removeEventListener("click", click); el.querySelectorAll(".is-pop").forEach((c) => c.classList.remove("is-pop")); };
  }, [still]);

  useEffect(() => {
    const el = root.current;
    if (!el || still || !window.matchMedia("(hover: hover)").matches) return;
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
  }, [still]);

  return (
    <section ref={root} className="tf" aria-labelledby="tf-title">
      {children}
    </section>
  );
}
