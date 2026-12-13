"use client";
import { useEffect, useRef, useSyncExternalStore, type PointerEvent } from "react";
import { usePathname } from "next/navigation";
import { THEME_COLOR, THEME_KEY, type Theme } from "@/lib/theme";

const current = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function apply(theme: Theme) {
  if (theme === "dark") document.documentElement.dataset.theme = "dark";
  else delete document.documentElement.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEME_COLOR[theme]);
  listeners.forEach((fn) => fn());
}

/** Where the cord is fixed, and how long it hangs at rest (px). */
const CORD_X = 28, REST = 14;
const CORD = `M${CORD_X} 0 Q${CORD_X} ${REST / 2} ${CORD_X} ${REST}`;
const RAYS = [-14, 24, 62, 118, 156, 194].map((deg) => {
  const a = (deg * Math.PI) / 180, p = (r: number) => `${(Math.cos(a) * r).toFixed(2)} ${(31 + Math.sin(a) * r).toFixed(2)}`;
  return `M${p(16.8)} L${p(21)}`;
});

/** The bulb on its cord: a sideways swing and an up-down spring, drawn straight to the SVG (no React renders). */
function useBulb(button: React.RefObject<HTMLButtonElement | null>) {
  const s = useRef({ x: 0, y: 0, vx: 0, vy: 0, held: false, raf: 0, last: 0 });
  const draw = () => {
    const { x, y } = s.current, bx = CORD_X + x, by = REST + y;
    button.current?.querySelector(".bulb-cord")?.setAttribute("d", `M${CORD_X} 0 Q${CORD_X + x * 0.2} ${by * 0.6} ${bx} ${by}`);
    button.current?.querySelector(".bulb")?.setAttribute("transform", `translate(${bx} ${by}) rotate(${-x * 1.5})`);
  };
  const tick = (now: number) => {
    const b = s.current;
    if (b.held) { b.raf = 0; return; }
    let left = Math.min(0.05, (now - b.last) / 1000 || 0.016); b.last = now;
    for (; left > 0; left -= 0.008) {
      const dt = Math.min(0.008, left);
      b.vx += (-70 * b.x - 2.6 * b.vx) * dt; b.x += b.vx * dt;
      b.vy += (-320 * b.y - 13 * b.vy) * dt; b.y += b.vy * dt;
      if (b.y < -9) { b.y = -9; b.vy *= -0.3; }
    }
    const still = Math.abs(b.x) + Math.abs(b.y) < 0.08 && Math.abs(b.vx) + Math.abs(b.vy) < 1.5;
    if (still) b.x = b.y = b.vx = b.vy = 0;
    draw();
    b.raf = still ? 0 : requestAnimationFrame(tick);
  };
  const run = () => { const b = s.current; if (!b.raf && !calm()) { b.last = performance.now(); b.raf = requestAnimationFrame(tick); } };
  useEffect(() => { const b = s.current; return () => cancelAnimationFrame(b.raf); }, []);
  return {
    push: (vx: number, vy: number) => { if (calm()) return; s.current.vx += vx; s.current.vy += vy; run(); },
    hold: (dx: number, dy: number) => {
      if (calm()) return;
      Object.assign(s.current, { held: true, vx: 0, vy: 0, x: Math.max(-20, Math.min(20, dx * 0.7)), y: Math.max(0, Math.min(34, dy * 0.7)) });
      draw();
    },
    drop: () => { if (s.current.held) { s.current.held = false; run(); } },
  };
}

/**
 * The light switch in the header: the bulb from the group's logo, hanging on a cord. On = light theme, off = dark.
 * Click, tap, pull or press Enter/Space. It swings and springs back like a real one. The new theme opens out from the
 * bulb when it lights, and the light closes back into it when it goes out (View Transitions; browsers without them,
 * and reduced motion, switch at once). The choice is saved and shared with other open tabs.
 */
export function ThemeLamp() {
  const theme = useSyncExternalStore(subscribe, current, () => "light" as Theme);
  const lamp = useRef<HTMLButtonElement>(null);
  const start = useRef<[number, number] | null>(null);
  const busy = useRef(false);
  const bulb = useBulb(lamp);

  // Next.js writes the light theme-color again on every page change, so set it after each one.
  const path = usePathname();
  useEffect(() => { const t = setTimeout(() => apply(current()), 50); return () => clearTimeout(t); }, [path]);

  useEffect(() => {
    const sync = (e: StorageEvent) => { if (e.key === THEME_KEY) apply(e.newValue === "dark" ? "dark" : "light"); };
    window.addEventListener("storage", sync);
    const hello = setTimeout(() => bulb.push(85, 0), 1800); // one small swing per visit, so people notice it
    return () => { window.removeEventListener("storage", sync); clearTimeout(hello); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const down = (e: PointerEvent) => { if (e.button === 0) { start.current = [e.clientX, e.clientY]; e.currentTarget.setPointerCapture(e.pointerId); bulb.hold(0, 6); } };
  const move = (e: PointerEvent) => { if (start.current) bulb.hold(e.clientX - start.current[0], 6 + e.clientY - start.current[1]); };
  const release = () => { start.current = null; bulb.drop(); };

  async function toggle() {
    const el = lamp.current;
    if (!el || busy.current) return;
    busy.current = true;
    const next: Theme = current() === "dark" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch { /* private mode: the switch still works for this visit */ }

    if (calm()) { apply(next); busy.current = false; return; }

    bulb.push(30, 330);
    await new Promise((r) => setTimeout(r, 130));
    const root = document.documentElement;
    const flip = () => { apply(next); if (next === "light") el.dataset.flick = ""; else delete el.dataset.flick; };

    if (!document.startViewTransition) flip();
    else {
      const b = el.querySelector(".bulb-glass")!.getBoundingClientRect();
      const x = b.left + b.width / 2, y = b.top + b.height / 2;
      const small = `circle(0px at ${x}px ${y}px)`;
      const full = `circle(${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px at ${x}px ${y}px)`;
      root.dataset.lamp = next === "light" ? "on" : "off";
      const t = document.startViewTransition(flip);
      try {
        await t.ready;
        root.animate({ clipPath: next === "light" ? [small, full] : [full, small] }, {
          duration: 850, easing: "cubic-bezier(.45,.05,.25,1)", fill: "both",
          pseudoElement: next === "light" ? "::view-transition-new(root)" : "::view-transition-old(root)",
        });
        await t.finished;
      } catch { /* the browser skipped the animation; the theme has still changed */ }
      delete root.dataset.lamp;
    }
    busy.current = false;
  }

  return (
    <button ref={lamp} type="button" role="switch" aria-checked={theme === "light"} aria-label="Light mode" className="lamp"
      title={theme === "light" ? "Switch off the light" : "Switch on the light"} onClick={toggle}
      onPointerEnter={(e) => { if (e.pointerType === "mouse") bulb.push(e.clientX < e.currentTarget.getBoundingClientRect().left + CORD_X ? 70 : -70, 0); }}
      onPointerDown={down} onPointerMove={move} onPointerUp={release} onPointerCancel={release}>
      <svg viewBox="0 0 56 76" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="bulb-halo"><stop offset="0" stopColor="#FFB84D" stopOpacity=".62" /><stop offset=".45" stopColor="#FFC97A" stopOpacity=".22" /><stop offset="1" stopColor="#FFD9A0" stopOpacity="0" /></radialGradient>
          <radialGradient id="bulb-lit" cx=".5" cy=".58" r=".62"><stop offset="0" stopColor="#FFFDF3" /><stop offset=".42" stopColor="#FFE7AE" /><stop offset="1" stopColor="#FFB547" /></radialGradient>
        </defs>
        <path className="bulb-cord" d={CORD} />
        <g className="bulb" transform={`translate(${CORD_X} ${REST})`}>
          <circle className="bulb-halo" cx="0" cy="31" r="46" fill="url(#bulb-halo)" />
          <path className="bulb-rays" d={RAYS.join(" ")} />
          <path className="bulb-glass" d="M-5.5 14.5 C-5.5 20 -12.5 23 -12.5 31 A12.5 12.5 0 1 0 12.5 31 C12.5 23 5.5 20 5.5 14.5 Z" />
          <path className="bulb-lit" d="M-5.5 14.5 C-5.5 20 -12.5 23 -12.5 31 A12.5 12.5 0 1 0 12.5 31 C12.5 23 5.5 20 5.5 14.5 Z" fill="url(#bulb-lit)" />
          <path className="bulb-wire" d="M0 15 V30 M-4.4 30 H4.4" />
          <path className="bulb-shine" d="M-8.4 32.5 A8.6 8.6 0 0 0 -4 38.8" />
          <path className="bulb-cap" d="M-3 0 H3 L4.5 3.4 H-4.5 Z" />
          <path className="bulb-base" d="M-5.2 5.4 H5.2 M-5.8 9.2 H5.8 M-5.2 13 H5.2" />
        </g>
      </svg>
    </button>
  );
}
