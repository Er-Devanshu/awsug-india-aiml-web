"use client";
import { useEffect, useRef, useState } from "react";
import type { Testimonial } from "@/lib/site";
import { Icon } from "./Icon";

/** Which landmarks stand behind each card: the right edge of its view in public/images/skyline-mask.svg (0 to 1454). */
const VIEWS = [1215, 286, 640, 1056, 1454];

/**
 * Testimonials as a turning row of cards: one in front, one tilted on each side. The next card comes forward by itself.
 * The timer is the CSS animation that fills the active dot (length: --turn in app/styles/home.css), so pausing that
 * animation pauses the turn: under the mouse, with keyboard focus, or off screen. On a touch
 * screen, a tap or swipe on the cards stops the turning, so a reader can take their time. The pause button before the dots
 * stops and restarts it for everyone, including screen reader users, whose reading does not move focus. The front card's edge glows, with two
 * lights running round it once per turn.
 * Behind the front quote: Indian landmarks in line art.
 * Under reduced motion nothing moves by itself; the dots still work.
 */
export function Voices({ items }: { items: Testimonial[] }) {
  const n = items.length;
  const longest = items.reduce((a, t) => (t.quote.length > a.length ? t.quote : a), "");
  const [active, setActive] = useState(0);
  const [off, setOff] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState(false);
  const touch = useRef([0, 0]);

  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setOff(!e.isIntersecting), { threshold: 0.3 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const go = (i: number) => setActive((i + n) % n);
  /** Place in the row: 0 in front, -1 and 1 at the sides, the rest wait out of sight. */
  const place = (i: number) => { const d = (i - active + n) % n; return d > n / 2 ? d - n : d; };

  return (
    <div ref={ref} className={`vo${off ? "" : " vo-seen"}${off || held ? " vo-paused" : ""}${held ? " vo-held" : ""}`} role="group" aria-roledescription="carousel" aria-labelledby="t-title">
      <div
        className="vo-stage"
        onTouchStart={(e) => { touch.current = [e.touches[0].clientX, e.touches[0].clientY]; }}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0].clientX - touch.current[0];
          const dy = e.changedTouches[0].clientY - touch.current[1];
          if (Math.abs(dy) > 10 && Math.abs(dy) >= Math.abs(dx)) return; // scrolling the page
          setHeld(true);
          if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
        }}
      >
        <div className="vo-size" aria-hidden="true" data-quote={longest} />
        {items.map((t, i) => {
          const p = place(i);
          return (
            <figure key={t.name} className="vo-card" data-place={p} aria-hidden={p !== 0} onClick={p === 0 ? undefined : () => go(i)}>
              <div className="vo-top">
                <svg className="vo-mark" viewBox="0 0 48 36" aria-hidden="true"><path d="M20 0C8 3 0 12 0 24c0 7 4 12 10.5 12S21 31 21 25s-4-10-9.5-10c.5-5 4-8.5 9.5-10zM47 0C35 3 27 12 27 24c0 7 4 12 10.5 12S48 31 48 25s-4-10-9.5-10c.5-5 4-8.5 9.5-10z" /></svg>
                <span className="vo-tag"><Icon name="star" className="size-4" />{t.tag}</span>
              </div>
              <blockquote>{t.quote}</blockquote>
              <figcaption>
                <span className="vo-avatar" aria-hidden="true">{t.initials}</span>
                <span>
                  <b>{t.name}</b>
                  <small>{t.role} · {t.city}</small>
                </span>
              </figcaption>
              <span className="vo-scene" aria-hidden="true" style={{ "--x": VIEWS[i % VIEWS.length] } as React.CSSProperties}><i /></span>
              <span className="vo-light" aria-hidden="true"><span className="vo-inner"><i /></span><span className="vo-halo"><span><i /><i /></span></span><span className="vo-edge"><i /><i /></span></span>
            </figure>
          );
        })}
      </div>
      {n > 1 && <div className="vo-dots">
        <button type="button" className="vo-pause" aria-label={held ? "Play the quotes" : "Pause the quotes"} onClick={() => setHeld(!held)}>
          <svg viewBox="0 0 16 16" aria-hidden="true">{held ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" />}</svg>
        </button>
        {items.map((t, i) => (
          <button key={t.name} type="button" className="vo-dot" aria-label={`Show quote ${i + 1} of ${n}`} aria-current={i === active} onClick={() => go(i)}>
            <i>{i === active && <b key={active} onAnimationEnd={() => go(active + 1)} />}</i>
          </button>
        ))}
      </div>}
    </div>
  );
}
