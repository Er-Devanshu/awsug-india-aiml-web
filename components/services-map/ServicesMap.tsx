"use client";
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Icon } from "@/components/Icon";
import { NewTab } from "@/components/NewTab";
import type { SessionLink } from "@/lib/session-links";
import { HexBadge } from "./HexBadge";
import { Glyph } from "./ServiceGlyphs";
import { BOTTOM_TICKS, CHEVRONS, H, NODES, SEGMENTS, SIGNAL, TOP_TICKS, W, servicePoints, type MapNode } from "./nodes";

/**
 * The clickable map of AWS services (home page, "What we build with"). One stage: the map on the left (on top when
 * narrow) and the chosen area's details beside it, in one card.
 *
 * The map: the four build steps numbered 1–4 along a line with arrowheads, Responsible AI as a band above every step
 * and Cloud & MLOps as a band under every step. The chosen area comes forward: its hexagon grows, its AWS services
 * branch out from it as small nodes, its paths light up, the other steps step back, and a light runs once along the
 * path to the area it leads to. On phones (under 40rem) the map becomes a vertical list of the steps between the
 * two bands, with the details under the list.
 *
 * Choosing an area: click or tap, hover with a mouse, Tab to it, or arrow keys / Home / End between the areas
 * (focus moves and the panel follows). Each area is a button with aria-pressed; a polite live region reads out the
 * new area and its services after a keyboard or click choice. Every panel entry sits in one grid cell, so the panel
 * keeps the height of its tallest entry and nothing jumps; the others are visibility: hidden.
 *
 * Guided run: the first time the map is on screen it steps through the six areas once (2.6 s each) and comes back
 * to step 1. A Pause button shows while it runs; it waits while the map is off screen, stops for good at the first
 * click, tap or key press in the map, and never starts with reduced motion. Without JavaScript every entry is listed.
 * `sessions`: per area id, up to two real sessions whose title names that topic (lib/session-links.ts, strict keywords);
 * an area with none shows nothing extra.
 * Styles: app/styles/services-map.css (classes .sk-*).
 */
const TOUR = ["data", "ml", "gen", "agents", "guard", "ops", "data"];
const TOUR_MS = 2600;

export function ServicesMap({ label = "AWS service areas", more = "and more as AWS releases them", sessions = {} }: { label?: string; more?: string; sessions?: Record<string, SessionLink[]> }) {
  const [sel, setSel] = useState(NODES[0].id);
  const [said, setSaid] = useState("");
  const [tour, setTour] = useState<"off" | "run" | "paused" | "done">("off");
  const [step, setStep] = useState(0);
  const [onScreen, setOnScreen] = useState(false);
  const [entered, setEntered] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const uid = useId();
  const byId = new Map(NODES.map((n) => [n.id, n]));
  const nodeId = (id: string) => `${uid}-n-${id}`;
  const cur = byId.get(sel) ?? NODES[0];
  const curIdx = cur.kind === "stage" ? (cur.step ?? 1) - 1 : -1;

  // entered (.is-in) once on screen (starts the one-off entrance and the guided run); onScreen pauses the run when off screen
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let started = false;
    const io = new IntersectionObserver(([e]) => {
      setOnScreen(e.isIntersecting);
      if (e.isIntersecting && !started) {
        started = true;
        setEntered(true);
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setTour((t) => (t === "off" ? "run" : t));
      }
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // the guided run: one area every TOUR_MS while on screen and not paused, then back to step 1 and done
  useEffect(() => {
    if (tour !== "run" || !onScreen) return;
    const t = setTimeout(() => {
      const nextStep = step + 1;
      if (nextStep >= TOUR.length) { setTour("done"); return; }
      setStep(nextStep);
      setSel(TOUR[nextStep]);
      if (nextStep === TOUR.length - 1) setTour("done");
    }, step === 0 ? TOUR_MS + 900 : TOUR_MS);
    return () => clearTimeout(t);
  }, [tour, onScreen, step]);

  const stopTour = useCallback(() => setTour((t) => (t === "run" || t === "paused" ? "done" : t)), []);

  const choose = (n: MapNode, announce = true) => {
    stopTour();
    setSel(n.id);
    if (announce) setSaid(`${n.title}: ${n.services.map((s) => s.name).join(", ")}`);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = NODES.length - 1;
    const to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    document.getElementById(nodeId(NODES[(to + NODES.length) % NODES.length].id))?.focus(); // onFocus chooses it
  };

  const touring = tour === "run" || tour === "paused";
  const pts = servicePoints(cur);
  const boardCls = ["sk-board", cur.kind === "stage" ? "is-stage-sel" : `is-band-sel is-${cur.id}-sel`].join(" ");

  return (
    <div ref={root} className={`sk${entered ? " is-in" : ""}${touring ? " is-touring" : ""}`}
      onPointerDownCapture={(e) => { if (!(e.target as Element).closest(".sk-tour")) stopTour(); }}
      onKeyDownCapture={(e) => { if (!(e.target as Element).closest(".sk-tour")) stopTour(); }}>
      <div className="sk-stage">
        <div className={boardCls} role="group" aria-label={label}>
          <svg className="sk-routes" viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
            {TOP_TICKS.map((d, i) => <path key={`t${i}`} className="sk-tick sk-tick--top" d={d} />)}
            {BOTTOM_TICKS.map((d, i) => <path key={`b${i}`} className={`sk-tick sk-tick--bottom${i === curIdx ? " is-under" : ""}`} d={d} />)}
            {SEGMENTS.map((d, i) => (
              <path key={`s${i}`} className={`sk-seg${i < curIdx ? " is-done" : ""}${i === curIdx ? " is-next" : ""}`} d={d} />
            ))}
            {CHEVRONS.map((d, i) => <path key={`c${i}`} className={`sk-chev${i < curIdx + 1 && curIdx >= 0 ? " is-on" : ""}`} d={d} />)}
            {pts.map((p, j) => p.from && <path key={`${sel}-l${j}`} className="sk-svc-link" d={p.from} style={{ "--j": j } as CSSProperties} />)}
            {SIGNAL[sel] && <path key={`${sel}-sig-${step}`} className="sk-signal" d={SIGNAL[sel]} pathLength={100} />}
          </svg>

          {NODES.map((n, i) => {
            const on = sel === n.id;
            const cls = ["sk-node", `sk-node--${n.kind}`, `sk-node--${n.id}`, on ? "is-sel" : "", n.kind === "stage" && curIdx >= 0 && (n.step ?? 0) - 1 < curIdx ? "is-past" : ""].join(" ");
            return (
              <button key={n.id} id={nodeId(n.id)} type="button" className={cls}
                style={{ "--x": `${n.x}%`, "--y": `${n.y}%`, "--i": i } as CSSProperties}
                aria-pressed={on} aria-controls={`${uid}-panel`}
                onClick={() => choose(n)} onFocus={() => choose(n)} onKeyDown={(e) => onKey(e, i)}
                onPointerEnter={(e) => { if (e.pointerType === "mouse") choose(n, false); }}>
                {n.step && <span className="sk-num" aria-hidden="true">{n.step}</span>}
                <span className="sk-emblem" aria-hidden="true"><HexBadge area={n.area} className="sk-hex" /></span>
                <span className="sk-label">{n.step && <span className="sk-sr">Step {n.step}: </span>}{n.title}</span>
              </button>
            );
          })}

          {pts.map((p, j) => (
            <span key={`${sel}-${j}`} className="sk-sn" aria-hidden="true" style={{ "--x": `${p.x}%`, "--y": `${p.y}%`, "--j": j } as CSSProperties}>
              <Glyph name={cur.services[j].glyph} className="sk-sn-svg" />
            </span>
          ))}
        </div>

        <div id={`${uid}-panel`} className="sk-panel">
          {NODES.map((n) => {
            const nx = n.next ? byId.get(n.next) : undefined;
            return (
              <section key={n.id} className={`sk-detail${sel === n.id ? " is-sel" : ""}`} aria-labelledby={`${uid}-${n.id}`}>
                <div className="sk-detail-head">
                  <span className="sk-emblem" aria-hidden="true"><HexBadge area={n.area} className="sk-hex" /></span>
                  <div className="sk-head-text">
                    <h3 id={`${uid}-${n.id}`} className="sk-title">{n.title}</h3>
                  </div>
                </div>
                <p className="sk-text">{n.text}</p>
                <h4 className="sk-svc-title">AWS services</h4>
                <ul className="sk-svc">
                  {n.services.map((s, j) => (
                    <li key={s.name} style={{ "--j": j } as CSSProperties}>
                      <span className="sk-svc-ic" aria-hidden="true"><Glyph name={s.glyph} className="sk-svc-svg" /></span>
                      <span className="sk-svc-txt"><span className="sk-svc-name">{s.name}</span>{s.note && <span className="sk-svc-note">{s.note}</span>}</span>
                    </li>
                  ))}
                </ul>
                <p className="sk-more">{more}</p>
                {(sessions[n.id]?.length ?? 0) > 0 && (
                  <>
                    <h4 className="sk-svc-title">Our sessions on this</h4>
                    <ul className="sk-talks">
                      {sessions[n.id].map((t) => (
                        <li key={t.url}>
                          <a className="sk-talk" href={t.url} target="_blank" rel="noopener">
                            <span>{t.title}</span>{t.upcoming && <span className="sk-talk-up">Upcoming</span>}<NewTab />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                {nx && (
                  <div className="sk-foot">
                    <button type="button" className="sk-next" onClick={() => document.getElementById(nodeId(nx.id))?.focus()}>
                      {n.nextWord} <b>{nx.title}</b><Icon name="arrow" className="sk-next-ic" />
                    </button>
                  </div>
                )}
              </section>
            );
          })}
          {touring && (
            <button type="button" className="sk-tour"
              onClick={() => setTour((t) => (t === "run" ? "paused" : "run"))}>
              <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" className="sk-tour-ic">
                {tour === "run" ? <path d="M5 3.5v9M11 3.5v9" /> : <path d="M5.5 3.5 12 8l-6.5 4.5z" />}
              </svg>
              {tour === "run" ? "Pause" : "Play"}<span className="sk-sr"> the walk through the areas</span>
            </button>
          )}
        </div>
      </div>
      <p className="sk-sr" aria-live="polite">{said}</p>
    </div>
  );
}
