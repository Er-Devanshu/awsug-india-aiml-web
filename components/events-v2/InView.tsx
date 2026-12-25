"use client";
import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";

export type InViewProps = {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  /** The element to render (default div). Any tag works, e.g. "ol", "a" (pass href), "section". */
  as?: ElementType;
  /** Also toggle `.is-off` while out of view or while the tab is hidden, so a looping animation inside can pause. */
  pause?: boolean;
  /** Share of the element that must be visible to count as "in view" (default 0.2). */
  threshold?: number;
  /** Any other attribute (href, role, id, aria-*, data-* …) goes on the element. */
  [attr: string]: unknown;
};

/**
 * The in-view switch behind the Events page animations: adds `.is-in` once the element is on
 * screen (fills, stamps, road draws run from that) and, with `pause`, `.is-off` while it is off screen or the tab is
 * hidden. The class is set straight on the DOM node (no React re-render). Start states in CSS apply only under
 * `.js` with motion allowed (`.js .x:not(.is-in) …`), so with JS off or reduced motion the final state shows at once.
 * To pause one looping element, render that element itself with `pause` (e.g. `as="a"`), not its whole section.
 */
export function InView({ children, className = "", as: Tag = "div", pause = false, threshold = 0.2, ...rest }: InViewProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const once = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("is-in"); once.disconnect(); } }, { threshold, rootMargin: "0px 0px -6% 0px" });
    once.observe(el);
    if (!pause) return () => once.disconnect();
    let on = false;
    const set = () => el.classList.toggle("is-off", !on || document.hidden);
    const watch = new IntersectionObserver(([e]) => { on = e.isIntersecting; set(); });
    watch.observe(el);
    document.addEventListener("visibilitychange", set);
    return () => { once.disconnect(); watch.disconnect(); document.removeEventListener("visibilitychange", set); };
  }, [pause, threshold]);
  return <Tag ref={ref} className={`g-inview ${className}`} {...rest}>{children}</Tag>;
}
