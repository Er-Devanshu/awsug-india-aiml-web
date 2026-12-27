"use client";
/* The /login picture: one light for every member of our Meetup group (the real, live count). The lights gather into
   our logo (Learn), blocks (Build), people (Together) and the AWS logo. One brighter light by the card is the visitor: it moves in as
   they type or choose a button, and joins the others when they go. Decoration only; signing in never waits for it.
   Plain 2D canvas, no library. Stops while the tab is hidden or the picture is off screen, and is one still picture
   for people who ask for less motion. */
import { useEffect, useRef } from "react";

export type Shape = "aws" | "learn" | "build" | "together";
const AWS_LOGO = "/images/brand/aws-logo-for-light.svg";
const MAX = 6000;
type Pt = [number, number, number, number]; // x, y (0..1 inside a square), tone 0..1, colour (0 theme, 1 white, 2 AWS orange)

/** Draws one shape in a 400 px square; brightness becomes how many lights gather there, and how warm they are. */
function drawShape(g: CanvasRenderingContext2D, s: Shape, aws: HTMLImageElement | null) {
  g.clearRect(0, 0, 400, 400);
  if (s === "aws") { if (aws) g.drawImage(aws, 0, 0, 400, 400); return; }
  g.lineCap = "round"; g.lineJoin = "round";
  const w = (a: number) => `rgba(255,255,255,${a})`;
  if (s === "learn") {
    // Our logo: the hexagon, the bulb with its rays, two clouds and the plus signs, in the logo's own coordinates.
    g.save(); g.scale(400 / 760, 400 / 760); g.translate(-247, -77);
    const line = (d: string, width: number, a = 1) => { g.strokeStyle = w(a); g.lineWidth = width; g.stroke(new Path2D(d)); };
    const glow = g.createRadialGradient(631, 432, 20, 631, 432, 250);
    glow.addColorStop(0, w(.3)); glow.addColorStop(.38, w(.16)); glow.addColorStop(1, w(0));
    g.fillStyle = glow; g.beginPath(); g.arc(631, 432, 250, 0, 7); g.fill();
    line("M597.5 109Q627 92 656.5 109L916.5 259Q946 276 946 310V606Q946 640 916.5 656.8L656.5 805.2Q627 822 597.5 805.2L337.5 656.8Q308 640 308 606V310Q308 276 337.5 259Z", 12);
    line("M588 556V519C558 500 537 470 537 432A94 94 0 0 1 725 432C725 470 706 500 677 519V556Z", 13);
    line("M610 469H653M631 469V552", 11, .8);
    line("M594 579H669M594 602H669M612 622H650", 13);
    line("M567 283L582 317M697 283L682 317M485 373L517 387M779 373L747 387M485 495L517 481M779 495L747 481", 11);
    line("M333 311A26 26 0 0 1 384 300A24 24 0 0 1 422 309A18 18 0 0 1 426 345H384M322 333A24 24 0 0 1 344 354A20 20 0 0 1 378 361A17 17 0 0 1 384 394H318", 11);
    line("M735 681A32 32 0 0 0 726 737H748M735 681A47 47 0 0 1 820 666A30 30 0 0 1 854 684", 11);
    line("M867 407V447M847 427H887M433 599V639M413 619H453", 12);
    g.restore();
  } else if (s === "build") {
    const cube = (x: number, y: number, r: number) => {
      const h = r * .5, face = (p: string, a: number) => { const q = new Path2D(p); g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.fill(q); g.globalCompositeOperation = "source-over"; g.fillStyle = w(a); g.fill(q); g.strokeStyle = w(1); g.lineWidth = 6; g.stroke(q); };
      face(`M${x} ${y - r}L${x + r * .87} ${y - h}L${x} ${y}L${x - r * .87} ${y - h}Z`, .62);
      face(`M${x - r * .87} ${y - h}L${x} ${y}V${y + r}L${x - r * .87} ${y + h}Z`, .3);
      face(`M${x + r * .87} ${y - h}L${x} ${y}V${y + r}L${x + r * .87} ${y + h}Z`, .1);
    };
    cube(118, 270, 88); cube(282, 270, 88); cube(200, 128, 88);
  } else {
    const person = (x: number, y: number, k: number, a: number) => {
      const body = new Path2D(`M${x - 62 * k} ${y + 158 * k}V${y + 112 * k}A${62 * k} ${62 * k} 0 0 1 ${x + 62 * k} ${y + 112 * k}V${y + 158 * k}Z`);
      const head = new Path2D(); head.arc(x, y, 37 * k, 0, 7);
      for (const p of [body, head]) {
        g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.strokeStyle = "#000"; g.lineWidth = 24; g.fill(p); g.stroke(p);
        g.globalCompositeOperation = "source-over"; g.fillStyle = w(a); g.fill(p); g.strokeStyle = w(1); g.lineWidth = 7; g.stroke(p);
      }
    };
    person(92, 118, 1.12, .26); person(308, 118, 1.12, .26); person(200, 152, 1.42, .46);
  }
}

function sample(s: Shape, n: number, rnd: () => number, aws: HTMLImageElement | null): Pt[] {
  const c = document.createElement("canvas"); c.width = c.height = 400;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (!g) return [];
  drawShape(g, s, aws);
  const px = g.getImageData(0, 0, 400, 400).data, out: Pt[] = [];
  for (let guard = 0; out.length < n && guard < n * 400; guard++) {
    const x = rnd() * 400, y = rnd() * 400, at = ((y | 0) * 400 + (x | 0)) * 4, a = px[at + 3] / 255;
    if (a > 0 && rnd() < a * a) out.push([x / 400, y / 400, a, s !== "aws" ? 0 : px[at] > 140 ? 2 : 1]);
  }
  return out;
}

/** Small repeatable random numbers, so the picture is the same on every visit. */
function seeded(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

export function MemberLights({ count, shape }: { count: number; shape: Shape }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const setShape = useRef<(s: Shape) => void>(() => {});
  const first = useRef(shape);

  useEffect(() => { setShape.current(shape); }, [shape]);

  useEffect(() => {
    const el = canvas.current, root = el?.closest<HTMLElement>(".lf"), stage = root?.querySelector<HTMLElement>(".lf-scene"), card = root?.querySelector<HTMLElement>(".lf-card");
    const g = el?.getContext("2d");
    if (!el || !g || !root || !stage || !card) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const n = Math.min(MAX, Math.max(1, count - 1)); // the visitor's own light makes up the last one
    const rnd = seeded(7), sky = Math.round(n * .13), gathered = n - sky;
    const shapes = {} as Record<Shape, Pt[]>;
    let aws: HTMLImageElement | null = null;
    const pts = (s: Shape) => (s === "aws" && !aws ? [] : (shapes[s] ??= sample(s, gathered, seeded(s.length * 31), aws)));
    const X = new Float32Array(n), Y = new Float32Array(n), VX = new Float32Array(n), VY = new Float32Array(n), TX = new Float32Array(n), TY = new Float32Array(n);
    const hue = new Uint8Array(n), nextHue = new Uint8Array(n);
    const tone = new Float32Array(n), phase = new Float32Array(n), stiff = new Float32Array(n), size = new Float32Array(n), wait = new Float32Array(n);
    const skyX = new Float32Array(sky), skyY = new Float32Array(sky);
    for (let i = 0; i < n; i++) { phase[i] = rnd() * 6.28; stiff[i] = .010 + rnd() * .016; size[i] = .75 + rnd() * rnd() * 1.1; if (i < sky) { skyX[i] = rnd(); skyY[i] = rnd(); } }

    let W = 0, H = 0, dpr = 1, box = { x: 0, y: 0, s: 1 }, home = { x: 0, y: 0 }, cur: Shape = first.current;
    let colours = ["#FFD9A8", "#FF9A3D", "#F27A1A"], you = "#FFFFFF", raf = 0, seen = true, clock = 0, last = 0;
    const me = { x: 0, y: 0, p: 0, want: 0, joined: false }, mouse = { x: -9999, y: -9999 }, wave = { x: 0, y: 0, t: 9 };

    const aim = (scatter: boolean) => {
      const p = pts(cur);
      for (let i = 0; i < n; i++) {
        if (i < sky) { TX[i] = skyX[i] * W; TY[i] = skyY[i] * H; tone[i] = .25; continue; }
        const q = p[i - sky]; if (!q) continue;
        TX[i] = box.x + q[0] * box.s; TY[i] = box.y + q[1] * box.s; tone[i] = q[2]; nextHue[i] = q[3]; if (!scatter) hue[i] = q[3];
        if (scatter) { wait[i] = q[0] * 26 + Math.random() * 14; const a = Math.random() * 6.28, f = 1 + Math.random() * 5; VX[i] += Math.cos(a) * f; VY[i] += Math.sin(a) * f; }
      }
    };
    const measure = () => {
      const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect(), c = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const fresh = W === 0; W = r.width; H = r.height; dpr = Math.min(2, devicePixelRatio || 1);
      el.width = Math.round(W * dpr); el.height = Math.round(H * dpr);
      const side = Math.min(s.width, s.height);
      box = { x: s.left - r.left + (s.width - side) / 2, y: s.top - r.top + (s.height - side) / 2, s: side };
      home = c.left - r.left > W * .4 ? { x: c.left - r.left - Math.min(46, W * .03), y: c.top - r.top + 54 } : { x: W * .9, y: Math.max(30, box.y + box.s * .04) };
      const css = getComputedStyle(root); colours = [1, 2, 3].map((i) => css.getPropertyValue(`--lf-dot-${i}`).trim() || colours[i - 1]); you = css.getPropertyValue("--lf-you").trim() || you;
      aim(false);
      if (fresh) { for (let i = 0; i < n; i++) { X[i] = still.matches ? TX[i] : Math.random() * W; Y[i] = still.matches ? TY[i] : Math.random() * H; } me.x = home.x; me.y = home.y; }
      if (still.matches) { X.set(TX); Y.set(TY); draw(); }
    };

    const draw = () => {
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const unit = Math.max(1, Math.min(2.6, box.s / 300));
      const paint = [...colours, "#FFFFFF", "#FF9900"];
      for (let k = 0; k < 5; k++) {
        g.fillStyle = paint[k];
        for (let i = 0; i < n; i++) {
          if ((hue[i] ? hue[i] + 2 : i % 3) !== k) continue;
          const tw = still.matches ? .85 : .74 + .26 * Math.sin(clock * .0011 + phase[i]);
          g.globalAlpha = i < sky ? .5 * tw : (.42 + .58 * tone[i]) * tw;
          const s = size[i] * unit; g.beginPath(); g.arc(X[i], Y[i], s * .78, 0, 6.3); g.fill();
        }
      }
      g.globalAlpha = 1;
      const pulse = still.matches ? 1 : 1 + .12 * Math.sin(clock * .0024), R = 26 * pulse;
      const halo = g.createRadialGradient(me.x, me.y, 0, me.x, me.y, R);
      halo.addColorStop(0, you); halo.addColorStop(.16, you); halo.addColorStop(.24, colours[1] + "88"); halo.addColorStop(1, colours[1] + "00");
      g.fillStyle = halo; g.beginPath(); g.arc(me.x, me.y, R, 0, 6.3); g.fill();
      if (me.p < .55) { g.globalAlpha = 1 - me.p / .55; g.fillStyle = you; g.font = `700 14px ${getComputedStyle(root).fontFamily}`; g.textAlign = "center"; g.fillText("you", me.x, me.y + 34); g.globalAlpha = 1; }
    };

    const step = (now: number) => {
      const dt = Math.min(2.2, last ? (now - last) / 16.67 : 1); last = now; clock += dt * 16.67;
      me.p += (me.want - me.p) * .055 * dt;
      const cx = box.x + box.s * .5, cy = box.y + box.s * .46, e = me.p, bend = Math.sin(e * Math.PI) * box.s * .16;
      me.x = home.x + (cx - home.x) * e + Math.sin(clock * .0013) * 4 * (1 - e); me.y = home.y + (cy - home.y) * e - bend + Math.cos(clock * .0017) * 5 * (1 - e);
      if (me.want === 1 && !me.joined && me.p > .93) { me.joined = true; wave.x = me.x; wave.y = me.y; wave.t = 0; }
      wave.t += dt * .017; const ring = wave.t * Math.max(W, H) * .7;
      const damp = Math.pow(.86, dt), reach = 92;
      for (let i = 0; i < n; i++) {
        if (wait[i] > 0) { wait[i] -= dt; if (wait[i] <= 0) hue[i] = nextHue[i]; }
        else {
          const k = i < sky ? .004 : stiff[i];
          VX[i] += (TX[i] - X[i] + Math.sin(clock * .0006 + phase[i]) * (i < sky ? 14 : 1.6)) * k * dt; VY[i] += (TY[i] - Y[i] + Math.cos(clock * .0007 + phase[i]) * (i < sky ? 14 : 1.6)) * k * dt;
        }
        const dx = X[i] - mouse.x, dy = Y[i] - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < reach * reach && d2 > .01) { const d = Math.sqrt(d2), f = (1 - d / reach) * 1.5 * dt; VX[i] += (dx / d) * f; VY[i] += (dy / d) * f; }
        if (wave.t < 1.4) { const wx = X[i] - wave.x, wy = Y[i] - wave.y, d = Math.hypot(wx, wy) || 1, near = Math.abs(d - ring); if (near < 40) { const f = (1 - near / 40) * 2.2 * dt; VX[i] += (wx / d) * f; VY[i] += (wy / d) * f; } }
        VX[i] *= damp; VY[i] *= damp; X[i] += VX[i] * dt; Y[i] += VY[i] * dt;
      }
      draw(); raf = requestAnimationFrame(step);
    };
    const play = () => { cancelAnimationFrame(raf); last = 0; if (still.matches) { me.x = home.x; me.y = home.y; measure(); } else if (seen && !document.hidden) raf = requestAnimationFrame(step); };

    setShape.current = (s) => { if (s === cur) return; cur = s; if (!W) return; aim(!still.matches); if (still.matches) { X.set(TX); Y.set(TY); draw(); } };

    /* The visitor's light follows what they do in the card. Nothing typed is read beyond how long it is. */
    const typed = () => { const i = card.querySelector<HTMLInputElement>("input"); return i ? Math.min(.78, i.value.length * .045) : 0; };
    const onInput = () => { me.joined = false; me.want = Math.max(.12, typed()); };
    const onHot = (e: Event) => { const t = e.target as Element; if (t.closest(".au-provider:not(:disabled)")) me.want = .5; else if (t.closest("input")) me.want = Math.max(.12, typed()); };
    const onCold = (e: Event) => { if ((e.target as Element).closest(".au-provider, input") && me.want !== 1) me.want = typed(); };
    const onGo = (e: Event) => { if (e.type === "submit" ? !!typed() : (e.target as Element).closest(".au-provider:not(:disabled)")) me.want = 1; };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "touch") return; const r = el.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; };
    const onLeave = () => { mouse.x = mouse.y = -9999; };
    const onTap = (e: PointerEvent) => { if ((e.target as Element).closest(".lf-card, button, a")) return; const r = el.getBoundingClientRect(); wave.x = e.clientX - r.left; wave.y = e.clientY - r.top; wave.t = 0; };
    card.addEventListener("input", onInput); card.addEventListener("focusin", onHot); card.addEventListener("pointerover", onHot);
    card.addEventListener("focusout", onCold); card.addEventListener("pointerout", onCold); card.addEventListener("submit", onGo); card.addEventListener("click", onGo);
    root.addEventListener("pointermove", onMove); root.addEventListener("pointerleave", onLeave); root.addEventListener("pointerdown", onTap);
    document.addEventListener("visibilitychange", play); still.addEventListener("change", play);
    const size$ = new ResizeObserver(measure); size$.observe(el); size$.observe(stage); size$.observe(card);
    const theme$ = new MutationObserver(measure); theme$.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const view$ = new IntersectionObserver(([x]) => { seen = x.isIntersecting; play(); }); view$.observe(el);
    const logo = new Image();
    logo.onload = () => { aws = logo; if (cur === "aws" && W) { aim(!still.matches); if (still.matches) { X.set(TX); Y.set(TY); draw(); } } };
    logo.src = AWS_LOGO;
    measure(); play();
    return () => {
      logo.onload = null; cancelAnimationFrame(raf); size$.disconnect(); theme$.disconnect(); view$.disconnect();
      card.removeEventListener("input", onInput); card.removeEventListener("focusin", onHot); card.removeEventListener("pointerover", onHot);
      card.removeEventListener("focusout", onCold); card.removeEventListener("pointerout", onCold); card.removeEventListener("submit", onGo); card.removeEventListener("click", onGo);
      root.removeEventListener("pointermove", onMove); root.removeEventListener("pointerleave", onLeave); root.removeEventListener("pointerdown", onTap);
      document.removeEventListener("visibilitychange", play); still.removeEventListener("change", play);
    };
  }, [count]);

  return <canvas ref={canvas} className="lf-canvas" aria-hidden="true" />;
}
