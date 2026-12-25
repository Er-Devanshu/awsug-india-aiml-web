"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { DeckCard } from "@/lib/deck";
import "@/app/styles/events-deck.css";

const STEP_MS = 4500;

/**
 * The changing banner stack (see HeroDeck). Every STEP_MS the front banner slides away and the next one comes forward,
 * the two behind shifting up, looping through every card without end. Only the three shown, the next one (so it never
 * flashes blank) and the one leaving are rendered. A banner that fails to load falls back to its local copy, then is
 * skipped. It pauses on hover, on keyboard focus, off screen, in a hidden tab and with the pause button; under
 * reduced motion it stays still. The front banner's alt names its session; nothing is announced when it changes.
 */
export function DeckRotate({ cards: all, sizes }: { cards: DeckCard[]; sizes: string }) {
  const [failed, setFailed] = useState<Record<string, number>>({});
  const cards = all.filter((c) => (failed[c.id] ?? 0) < (c.fallback ? 2 : 1));
  const n = cards.length;
  const [start, setStart] = useState(0);
  const [moved, setMoved] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [held, setHeld] = useState({ hover: false, focus: false });
  const [env, setEnv] = useState({ visible: false, hidden: false, still: true });
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setEnv((s) => ({ ...s, still: mq.matches, hidden: document.hidden }));
    sync();
    const io = new IntersectionObserver(([e]) => {
      setEnv((s) => ({ ...s, visible: e.isIntersecting }));
      if (e.isIntersecting) setSeen(true);
    }, { threshold: 0.2 });
    io.observe(el);
    mq.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); mq.removeEventListener("change", sync); document.removeEventListener("visibilitychange", sync); };
  }, []);

  const running = n > 1 && !env.still && env.visible && !env.hidden && !userPaused && !held.hover && !held.focus;
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => { setMoved(true); setStart((s) => s + 1); }, STEP_MS);
    return () => clearInterval(t);
  }, [running]);

  const onError = useCallback((id: string) => setFailed((f) => ({ ...f, [id]: (f[id] ?? 0) + 1 })), []);
  if (n === 0) return null;

  const front = ((start % n) + n) % n;
  const slotOf = (i: number) => (i - front + n) % n;
  // Slots 0–2 show, 3 waits behind (preloaded), the last one is the banner that just left the front.
  const render = cards
    .map((c, i) => ({ c, slot: slotOf(i) }))
    .filter(({ slot }) => slot <= 3 || (moved && n > 4 && slot === n - 1));

  return (
    <div
      ref={ref}
      className={`evd evd-rot${seen ? " is-in" : ""}${moved ? " is-cycling" : ""}`}
      role="group"
      aria-roledescription="banner stack"
      aria-label="Banners of our sessions"
      data-n={Math.min(n, 3)}
      onMouseEnter={() => setHeld((h) => ({ ...h, hover: true }))}
      onMouseLeave={() => setHeld((h) => ({ ...h, hover: false }))}
      onFocus={() => setHeld((h) => ({ ...h, focus: true }))}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHeld((h) => ({ ...h, focus: false })); }}
    >
      {render.map(({ c, slot }) => {
        const out = slot === n - 1 && slot > 3;
        const src = (failed[c.id] ?? 0) >= 1 && c.fallback ? c.fallback : c.src;
        return (
          <div key={c.id} className="evd-card" data-slot={out ? "out" : slot} aria-hidden={slot !== 0 || undefined}>
            <div className="evv-cover">
              <Image
                src={src}
                alt={slot === 0 ? `Banner: ${c.title}` : ""}
                fill
                sizes={sizes}
                className="evv-cover-img"
                style={c.trim ? { transform: `scale(${c.trim})`, transformOrigin: "left center" } : undefined}
                {...(slot === 0 && !moved ? { preload: true, fetchPriority: "high" as const } : { loading: "eager" as const })}
                onError={() => onError(c.id)}
              />
            </div>
          </div>
        );
      })}
      {n > 1 && !env.still && (
        <button type="button" className="evd-toggle" onClick={() => setUserPaused((p) => !p)} aria-pressed={userPaused} aria-label={userPaused ? "Play banners" : "Pause banners"}>
          {userPaused
            ? <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
            : <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor" /></svg>}
        </button>
      )}
    </div>
  );
}
