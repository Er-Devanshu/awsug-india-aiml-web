"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { CHAPTERS, QUALITIES, SCENE_H, SCENE_W } from "@/lib/story";
import { CAST, Desk, Effects, Person, Room, spotOf, type Step, type Walk } from "./StoryArt";

/**
 * The event story: a room that plays an in-person evening on an endless loop, from the door opening to the group
 * photo and a thank-you at the door on the way out, then the next evening begins. Visitors can jump to a chapter or do the one thing a
 * chapter offers (open the door, scan a badge, change the slide…); the loop then carries on from there. It holds
 * still off screen, in hidden tabs, after Escape, and for people whose device asks for reduced motion. On phones one
 * chapter fills the frame and a swipe moves between them.
 */
const STEPS: readonly Step[] = CHAPTERS.map((c) => c.id);
const SLIDES = ["plan", "net", "code", "flow"] as const;
const LENGTH: Partial<Record<Step, number>> = { session: 9400, photo: 6400, goodbye: 7600 };
const ACT_AT: Partial<Record<Step, number>> = { arrive: 1500, session: 900, photo: 2400, goodbye: 2600 };
const STEP_LEN = 30, PHONE = "(max-width: 40rem)";
const LOGOS = { light: "/images/brand/logo-mark-orange-screen.svg", dark: "/images/brand/logo-mark-purple-screen.svg" };

/** How each person gets from where they were to where they are going: later starters wait their turn. */
function plan(prev: ReturnType<typeof spotOf>[], next: ReturnType<typeof spotOf>[], step: Step, n0: number) {
  const walks = new Map<string, Walk>();
  let n = 0;
  CAST.forEach((m, i) => {
    const a = prev[i], b = next[i];
    if (a.x === b.x && a.y === b.y) return;
    const dist = Math.hypot(b.x - a.x, (b.y - a.y) * 1.6);
    const steps = Math.max(2, Math.round(dist / STEP_LEN / 2) * 2);
    const enter = a.m === "off", exit = b.m === "off";
    // getting up from a chair, or going to sit on one: the standing figure walks from just behind the chair, feet on the floor
    const chair = !m.look.wheel;
    const rise = chair && a.m === "sit" && b.m === "stand", sitdown = chair && a.m === "stand" && b.m === "sit";
    const delay = (enter && step === "arrive" ? 500 : 0) + n++ * 260;
    walks.set(m.id, { id: n0, delay, dur: Math.round(Math.min(3200, Math.max(700, dist * 5.2))), steps, dir: b.x < a.x ? -1 : 1, enter, exit, rise, sitdown });
  });
  return walks;
}

export default function EventStory({ aws }: { aws: string | null }) {
  const root = useRef<HTMLDivElement>(null);
  const [si, setSi] = useState(0);
  const [acted, setActed] = useState(false);
  const [slide, setSlide] = useState(0);
  const [bump, setBump] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [still, setStill] = useState(false);
  const [stopped, setStopped] = useState(false);
  const [phone, setPhone] = useState(false);
  const [dark, setDark] = useState(false);
  const [said, setSaid] = useState("");
  const [glow, setGlow] = useState<string | null>(null);
  const [flash, setFlash] = useState(0);
  const step = STEPS[si];
  const ci = si;
  const ch = CHAPTERS[si];
  const live = onScreen && tabVisible;
  const running = live && !still && !stopped;

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)"), ph = window.matchMedia(PHONE);
    const set = () => { setStill(rm.matches); setPhone(ph.matches); };
    set();
    rm.addEventListener("change", set); ph.addEventListener("change", set);
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { threshold: 0.25 });
    if (root.current) io.observe(root.current);
    const vis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", vis);
    const theme = () => setDark(document.documentElement.dataset.theme === "dark");
    theme();
    const mo = new MutationObserver(theme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => { rm.removeEventListener("change", set); ph.removeEventListener("change", set); io.disconnect(); mo.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, []);

  // the loop: each step does its one thing, then moves on; a visitor's tap restarts the step's clock
  useEffect(() => {
    if (!running) return;
    const timers: number[] = [];
    const later = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
    const actAt = Math.max(ACT_AT[step] ?? 1500, walkEnd.current + 200);
    // the walks the action itself sets off (guests leaving at Goodbye); the step only ends once they are done
    const after = plan(CAST.map((m) => spotOf(m, step, false)), CAST.map((m) => spotOf(m, step, true)), step, 0);
    const afterEnd = Math.max(0, ...[...after.values()].map((w) => w.delay + w.dur));
    if (!acted) later(actAt, () => setActed(true));
    if (step === "session") for (let k = 1; k < 4; k++) later(actAt + k * 2300, () => setSlide(k));
    later(Math.max(LENGTH[step] ?? 6400, acted ? 0 : actAt + Math.max(3400, afterEnd + 900)), () => { setSi((i) => (i + 1) % STEPS.length); setActed(false); setSlide(0); });
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, si, bump]);

  // where everyone is, and how they walk there from where they were
  const done = acted || still;
  const spots = CAST.map((m) => spotOf(m, step, done));
  const prev = useRef(spots);
  const key = `${si}:${done}`;
  const planNo = useRef(0);
  const walks = useMemo(() => (still ? new Map<string, Walk>() : plan(prev.current, spots, step, ++planNo.current)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key, still]);
  // when the walks now under way finish; the chapter's own action waits for them, so nobody is interrupted mid-stride
  const walkEnd = useRef(0);
  walkEnd.current = Math.max(0, ...[...walks.values()].map((w) => w.delay + w.dur));
  const [settled, setSettled] = useState(key);
  useEffect(() => {
    prev.current = spots;
    const end = Math.max(0, ...[...walks.values()].map((w) => w.delay + w.dur));
    const t = window.setTimeout(() => setSettled(key), end + 50);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const walking = settled === key ? undefined : walks;
  // the host works behind the desk; when she is out on the floor (before and after the move) she is drawn in front of it
  const DESK_FRONT = 472;
  const hostFront = spots[0].y > DESK_FRONT && prev.current[0].y > DESK_FRONT;

  const go = useCallback((i: number) => {
    setSi(((i % STEPS.length) + STEPS.length) % STEPS.length); setActed(false); setSlide(0); setSaid(""); setBump((b) => b + 1);
  }, []);

  const act = () => {
    if (ch.id === "session") setSlide((s) => s + 1);
    if (ch.id === "photo") setFlash((f) => f + 1);
    if (acted && ch.id !== "session") { setActed(false); requestAnimationFrame(() => requestAnimationFrame(() => setActed(true))); }
    else setActed(true);
    setSaid(ch.act.done); setBump((b) => b + 1);
  };

  const pick = (name: string, chapter: number) => {
    go(chapter); setGlow(name);
    const r = root.current?.getBoundingClientRect();
    if (r && (r.top < 70 || r.top > window.innerHeight * 0.4)) root.current?.scrollIntoView({ block: "start", behavior: still ? "auto" : "smooth" });
    window.setTimeout(() => setGlow((g) => (g === name ? null : g)), 2600);
  };

  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape" && !stopped) { setStopped(true); setSaid("Movement stopped"); }
  };

  // keep the current chapter visible in the sideways-scrolling strip (phones)
  const strip = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const ol = strip.current, b = ol?.querySelectorAll("button")[ci];
    if (ol && b && ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: b.offsetLeft - (ol.clientWidth - b.offsetWidth) / 2, behavior: still ? "auto" : "smooth" });
  }, [ci, still]);

  // swipe between chapters on touch screens
  const start = useRef<[number, number] | null>(null);
  const down = (e: PointerEvent) => { start.current = [e.clientX, e.clientY]; };
  const up = (e: PointerEvent) => {
    if (!start.current) return;
    const dx = e.clientX - start.current[0], dy = e.clientY - start.current[1];
    start.current = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go((ci + (dx < 0 ? 1 : -1) + CHAPTERS.length) % CHAPTERS.length);
  };

  // phone camera: pan and zoom onto the chapter's part of the room
  const [cx, cy, cw, chh] = ch.crop;
  const k = 400 / cw;
  const cam = phone ? ({ transform: `translate(${-cx * k}px, ${-cy * k}px) scale(${k})` } as CSSProperties) : undefined;
  const place = ([x, y]: readonly [number, number]) => (phone
    ? { "--x": ((x - cx) / cw) * 100, "--y": ((y - cy) / chh) * 100 }
    : { "--x": (x / SCENE_W) * 100, "--y": (y / SCENE_H) * 100 }) as CSSProperties;
  const slideName = step === "session" ? SLIDES[slide % SLIDES.length] : step === "questions" ? "ask" : "none";
  const logo = dark ? LOGOS.dark : LOGOS.light;

  return (
    <div ref={root} className={`ev${running ? "" : " is-off"}${still ? " is-still" : ""}`} data-ch={step} data-ci={si}
      data-acted={done ? "1" : "0"} data-slide={slideName} onKeyDown={keys}>
      <p className="sr-only">A moving picture of one of our in-person events, from arrival to goodbye, on a loop. The speaker is a man in a shirt and glasses; the stage screen shows our group's logo{aws ? " and the AWS logo" : ""}. Press Escape to stop the movement.</p>
      <div className="ev-stage" onPointerDown={down} onPointerUp={up} onPointerCancel={() => (start.current = null)}>
        <svg viewBox={phone ? "0 0 400 500" : `0 0 ${SCENE_W} ${SCENE_H}`} className="sc ev-svg" aria-hidden="true" focusable="false">
          <g className="cam" style={cam}>
            <Room logo={logo} aws={aws} />
            <Person m={CAST[0]} spot={spots[0]} walk={walking?.get("host")} layer={hostFront ? "is-back is-hidden" : "is-back"} />
            <Desk />
            <Person m={CAST[0]} spot={spots[0]} walk={walking?.get("host")} layer={hostFront ? "is-front" : "is-front is-hidden"} />
            {CAST.slice(1).map((m, i) => <Person key={m.id} m={m} spot={spots[i + 1]} walk={walking?.get(m.id)} />)}
            <Effects />
          </g>
        </svg>
        {flash > 0 && <div key={flash} className="ev-flash" aria-hidden="true" />}
        <ul className="ev-tags">
          {ch.likes.map((q) => (
            <li key={q.name} style={place(q.at)} className={glow === q.name ? "is-glow" : undefined}><span className="ev-tag">{q.name}</span></li>
          ))}
        </ul>
        {(
          <button type="button" key={ch.id} className="ev-act" style={place(ch.act.at)} onClick={act}>
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4.5A6.5 6.5 0 0 1 11.5 21h-.6a6 6 0 0 1-4.6-2.2L3.6 15.5a1.6 1.6 0 0 1 2.3-2.2L9 15.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            {ch.act.label}
          </button>
        )}
      </div>

      <div className="ev-controls">
        <button type="button" className="ev-nav" onClick={() => go((ci - 1 + CHAPTERS.length) % CHAPTERS.length)} aria-label="Previous chapter">‹</button>
        <ol className="ev-steps" ref={strip}>
          {CHAPTERS.map((c, i) => (
            <li key={c.id}>
              <button type="button" aria-current={i === si ? "step" : undefined} onClick={() => go(i)}>
                {c.name}
                {i === si && running && <span key={`${si}-${bump}`} className="ev-prog" style={{ "--dur": `${LENGTH[c.id] ?? 6400}ms` } as CSSProperties} />}
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="ev-nav" onClick={() => go((ci + 1) % CHAPTERS.length)} aria-label="Next chapter">›</button>
      </div>

      <p className="ev-line">
        <b>{ch.name}.</b> {ch.line}
      </p>
      <p className="sr-only" aria-live="polite">{said}</p>

      <ul className="ev-likes" aria-label="What members liked about our events">
        {QUALITIES.map((q) => (
          <li key={q.name}><button type="button" onClick={() => pick(q.name, q.chapter)} aria-current={si === q.chapter ? "true" : undefined}>{q.name}</button></li>
        ))}
      </ul>
    </div>
  );
}
