// Builds components/skyline-data.ts: the About header's landmark line art.
//
// How it was made (Dec 2026):
// 1. Free Unsplash photos of each landmark (listed in public/images/CREDITS.md; photos are not kept in the repo).
// 2. Each photo was traced in Node with sharp: sky segmentation by region growing from the top edge gives the
//    skyline profile; a luminance mask + boundary trace gives closed shapes (palm). Douglas–Peucker simplified.
//    The traced points are in ./traces/*.json (900px-wide trace space, y down).
// 3. Here the traces are cleaned up by hand: symmetrised about each building's axis, stray poles and trees
//    removed, and the interior lines (arches, galleries, petals, minaret balconies) drawn by hand in the same
//    trace coordinates, read off the photos. Everything is then scaled into the 1000 x 320 banner.
//
// Run: node scripts/skyline/build.mjs
import fs from "fs";

const T = (n) => JSON.parse(fs.readFileSync(new URL(`./traces/${n}.json`, import.meta.url), "utf8"));
const r1 = (v) => Math.round(v * 10) / 10;
const G = 276; // front ground / water line
const GB = 268; // back-layer ground

/** Maps trace coords to banner coords. */
const mapper = (tx0, tbase, X, ground, s, sy = s) => (x, y) => [r1(X + (x - tx0) * s), r1(ground - (tbase - y) * sy)];

/** Transforms a path written with absolute M L H V C Q Z commands. */
function tp(m, d) {
  const tok = d.match(/[MLHVCQZ]|-?\d*\.?\d+/g);
  let i = 0, cmd = "", cx = 0, cy = 0;
  const out = [];
  const n = () => +tok[i++];
  const P = (x, y) => m(x, y).join(" ");
  while (i < tok.length) {
    if (/[A-Z]/.test(tok[i])) cmd = tok[i++];
    if (cmd === "Z") { out.push("Z"); continue; }
    if (cmd === "M" || cmd === "L") { cx = n(); cy = n(); out.push(cmd + P(cx, cy)); }
    else if (cmd === "H") { cx = n(); out.push("L" + P(cx, cy)); }
    else if (cmd === "V") { cy = n(); out.push("L" + P(cx, cy)); }
    else if (cmd === "C") { const a = [n(), n(), n(), n(), n(), n()]; cx = a[4]; cy = a[5]; out.push("C" + [P(a[0], a[1]), P(a[2], a[3]), P(a[4], a[5])].join(" ")); }
    else if (cmd === "Q") { const a = [n(), n(), n(), n()]; cx = a[2]; cy = a[3]; out.push("Q" + [P(a[0], a[1]), P(a[2], a[3])].join(" ")); }
    else throw new Error("bad path " + d);
  }
  return out.join("");
}
const id = (x, y) => [x, y];
const mir = (d, a) => tp((x, y) => [r1(2 * a - x), y], d);
const both = (d, a) => d + mir(d, a);
const circ = (cx, cy, r) => { const k = r * 0.5523; return `M${cx - r} ${cy}C${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r}C${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy}C${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r}C${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy}Z`; };
const poly = (pts, close = true) => "M" + pts.map((p) => p.join(" ")).join("L") + (close ? "Z" : "");
const clip = (pts, x0, x1) => pts.filter((p) => p[0] >= x0 && p[0] <= x1);
const symL = (pts, a) => { const L = pts.filter((p) => p[0] <= a); return L.concat(L.slice().reverse().map(([x, y]) => [2 * a - x, y]).filter((p) => p[0] > a)); };
const symR = (pts, a) => { const R = pts.filter((p) => p[0] >= a); return R.slice().reverse().map(([x, y]) => [2 * a - x, y]).filter((p) => p[0] < a).concat(R); };
const outline = (prof, base) => poly([[prof[0][0], base], ...prof, [prof[prof.length - 1][0], base]]);
function dp(p, eps) {
  if (p.length < 3) return p;
  const a = p[0], b = p[p.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  let md = 0, mi = 0;
  for (let k = 1; k < p.length - 1; k++) {
    const q = p[k];
    const d = L ? Math.abs((b[1] - a[1]) * q[0] - (b[0] - a[0]) * q[1] + b[0] * a[1] - b[1] * a[0]) / L : Math.hypot(q[0] - a[0], q[1] - a[1]);
    if (d > md) { md = d; mi = k; }
  }
  return md > eps ? dp(p.slice(0, mi + 1), eps).slice(0, -1).concat(dp(p.slice(mi), eps)) : [a, b];
}
/** Interpolated profile height at x. */
const at = (prof, x) => { for (let k = 1; k < prof.length; k++) { const [x0, y0] = prof[k - 1], [x1, y1] = prof[k]; if (x >= x0 && x <= x1) return x1 === x0 ? Math.min(y0, y1) : y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); } return prof[prof.length - 1][1]; };

/**
 * A landmark: o = outline (drawn first as a mask, last as the main stroke), faces = shaded fills
 * (g = gradient key), lines = interior detail. All in banner coordinates.
 */
const L = (name, m, o, faces = [], lines = "", extra = {}) => ({ name, o: tp(m, o), faces: faces.map(([g, d]) => ({ g, d: tp(m, d) })), lines: lines ? tp(m, lines) : "", ...extra });

/* ------------------------------------------------------------------ front layer */

/* Taj Mahal: traced from the photo, left half mirrored about the dome axis (x 458). */
const taj = (() => {
  const t = T("taj"), A = 458, B = 600;
  const prof = symL(clip(t.pts, 16, A), A);
  const m = mapper(16, B, 442, G, 0.2365);
  const domeD = (x0, x1, yb) => outline(prof.filter((p) => p[0] >= x0 && p[0] <= x1 && p[1] <= yb), yb);
  const niche = (x0, x1, top, bot) => { const c = (x0 + x1) / 2, sp = top + (x1 - x0) * 0.42; return `M${x0} ${bot}V${sp}C${x0} ${sp - 10} ${c - 10} ${top + 6} ${c} ${top}C${c + 10} ${top + 6} ${x1} ${sp - 10} ${x1} ${sp}V${bot}Z`; };
  const nichesL = [niche(304, 352, 452, 520), niche(304, 352, 540, 598), niche(238, 280, 456, 520), niche(238, 280, 544, 598)].join("");
  const minL = "M28 600V278H79V600Z";
  const minIL = "M129 600V365H168V600Z";
  return L("taj", m, outline(prof, B), [
    ["side", "M227 392H290V600H227Z"],
    ["lit2", "M626 392H689V600H626Z"],
    ["side", "M352 318H566V386H352Z"],
    ["lit", "M290 418H380V384H536V418H626V600H290Z"],
    ["deep", both(nichesL, A)],
    ["deep", "M405 600V480C405 462 440 446 458 438C476 446 511 462 511 480V600Z"],
    ["dome", domeD(352, 566, 318)],
    ["dome", domeD(296, 362, 378) + domeD(554, 620, 378)],
    ...[minL, minIL, mir(minL, A), mir(minIL, A)].map((d) => ["cyl", d]),
  ], [
    "M380 600V384M536 600V384M392 600V398H524V600",
    "M436 600V535C436 522 450 512 458 508C466 512 480 522 480 535V600",
    "M227 432H689M290 418V600M626 418V600M356 332H562M356 348H562M352 384H566",
    both("M298 418V378H358V418M306 418V398Q314 386 322 398V418M334 418V398Q342 386 350 398V418", A),
    both("M21 502H82M25 409H79M28 290H79M33 278V268M74 278V268M123 536H170M127 465H168M131 374H166", A),
    "M0 600H916V609H0Z",
  ].join(""), { shadow: { cx: 515, cy: 279, rx: 128, ry: 7 } });
})();

/* India Gate: traced steps of the photo, mirrored about x 442; side face added for depth. */
const gate = (() => {
  const A = 442, B = 1215;
  const half = [[0, 1215], [0, 517], [44, 517], [44, 442], [60, 407], [60, 385], [130, 384], [130, 297], [137, 297], [137, 251], [277, 251], [277, 230], [348, 230], [390, 219], [398, 211], [420, 202], [442, 200]];
  const prof = symL(half, A).slice(1, -1);
  const m = mapper(0, B, 704, G, 0.104);
  const arch = "M323 1215V860C323 800 380 773 442 773C504 773 561 800 561 860V1215Z";
  return L("gate", m, outline(prof, B), [
    ["side", "M884 1215L1014 1160V387L884 442Z"],
    ["side", "M754 384L884 329V242L754 297ZM746 297L876 242V196L746 251Z"],
    ["lit", outline(prof, B)],
    ["void", arch],
    ["side", "M323 1215V860C323 822 346 796 378 782L398 802C368 818 352 842 352 872V1215Z"],
  ], [
    "M286 1215V860C286 760 360 690 442 675C524 690 598 760 598 860V1215",
    "M0 545H884M0 808H286M598 808H884M0 940H286M598 940H884M60 545V1215M226 545V1215M658 545V1215M824 545V1215",
    "M190 300H694V370H190ZM137 251H746M130 384H754",
    circ(153, 681, 37) + circ(731, 681, 37),
    "M884 1215L1014 1160V387L884 442M754 384L884 329V242M746 297L876 242V196L746 251",
  ].join(""), { gold: true, shadow: { cx: 772, cy: 279, rx: 70, ry: 6 } });
})();

/* Lotus Temple: right half of the traced photo mirrored about the central petal (x 330). */
const lotus = (() => {
  const t = T("lotus"), A = 330, B = 520;
  const prof = symR(clip(t.pts, A, 742), A);
  const m = mapper(-82, B, 262, G, 0.182);
  const canopy = "M742 430C700 330 640 300 600 320C520 360 455 420 425 470H742Z";
  return L("lotus", m, outline(prof, 470) + "M-110 470H770V520H-110Z", [
    ["side", outline(prof, 470)],
    ["lit2", both("M330 103C395 150 470 250 505 330C470 380 445 420 425 470L425 470C440 330 380 170 330 103Z", A)],
    ["lit", "M235 470C220 330 280 170 330 103C380 170 440 330 425 470Z"],
    ["deep", both(canopy, A)],
    ["side", "M-100 470H760V500H-100Z"],
  ], [
    both("M357 118C420 175 470 260 495 330M505 194C495 240 488 290 482 330M742 430C700 330 640 300 600 320C520 360 455 420 425 470", A),
    "M235 470C220 330 280 170 330 103C380 170 440 330 425 470M-100 470H760M-100 500H760M330 103V88",
  ].join(""), { shadow: { cx: 318, cy: 279, rx: 88, ry: 6 } });
})();

/* Bandra–Worli Sea Link, drawn in banner coords from the photo: inverted-Y pylons, cable fans, deck on piers. */
const seaLink = (() => {
  const pylon = (c, top, split, w) => `M${c - w} ${G}L${c - w * 0.7} ${split}L${c - 2} ${top + 8}L${c} ${top}L${c + 2} ${top + 8}L${c + w * 0.7} ${split}L${c + w} ${G}L${c + w - 4} ${G}L${c + 3} ${split + 14}Q${c} ${split + 6} ${c - 3} ${split + 14}L${c - w + 4} ${G}Z`;
  const fan = (c, top, reach, n) => Array.from({ length: n }, (_, k) => { const f = (k + 1) / n, y = top + 10 + f * 26; return `M${c} ${r1(y)}L${r1(c - reach * f)} 244M${c} ${r1(y)}L${r1(c + reach * f)} 244`; }).join("");
  const piers = [12, 34, 92, 112, 178, 200].map((x) => `M${x} 249V${G}`).join("");
  return L("sealink", id, "M0 243H214V249H0Z" + pylon(62, 120, 196, 11) + pylon(150, 136, 204, 9), [], fan(62, 120, 56, 7) + fan(150, 136, 46, 6) + piers);
})();

/* Golden Temple (front, small, gold): traced, the gateway and causeway cropped away. */
const golden = (() => {
  const t = T("golden"), B = 400;
  const prof = clip(t.pts, 215, 596);
  const m = mapper(215, B, 832, G, 0.19);
  return L("golden", m, outline(prof, B), [["gold", outline(prof, B)]], "M230 205H585M222 300H592M222 340H592M300 340V400M360 340V400M450 340V400M510 340V400M226 252H588", { gold: true });
})();

/* South Indian gopuram: tiers measured off the photo (base : top : height = 400 : 215 : 1150), drawn by hand. */
const gopuram = (() => {
  const c = 955, base = 48, topW = 26, h = 118, tiers = 7;
  let o = `M${c - base / 2} ${G}`;
  const ys = [];
  for (let k = 0; k <= tiers; k++) {
    const y = G - (h * k) / tiers, w = base - ((base - topW) * k) / tiers;
    ys.push([y, w]);
    if (k) o += `L${r1(c - w / 2)} ${r1(y + 1.5)}L${r1(c - w / 2 - 1.5)} ${r1(y)}`;
  }
  const yt = G - h;
  o += `L${c - topW / 2 - 2} ${yt}Q${c - topW / 2 - 4} ${yt - 9} ${c - topW / 2 + 2} ${yt - 12}Q${c} ${yt - 20} ${c + topW / 2 - 2} ${yt - 12}Q${c + topW / 2 + 4} ${yt - 9} ${c + topW / 2 + 2} ${yt}`;
  for (let k = tiers; k >= 1; k--) { const [y, w] = ys[k]; o += `L${r1(c + w / 2 + 1.5)} ${r1(y)}L${r1(c + w / 2)} ${r1(y + 1.5)}`; }
  o += `L${c + base / 2} ${G}Z`;
  const lines = ys.slice(1).map(([y, w]) => `M${r1(c - w / 2 - 1.5)} ${r1(y)}H${r1(c + w / 2 + 1.5)}`).join("")
    + ys.slice(0, -1).map(([y, w], k) => { const yy = r1(y - h / tiers / 2), ww = w * 0.22; return `M${r1(c - ww / 2)} ${r1(y)}V${r1(yy)}Q${c} ${r1(yy - 3)} ${r1(c + ww / 2)} ${r1(yy)}V${r1(y)}` + (k % 2 ? `M${r1(c - w * 0.34)} ${r1(y - 3)}V${r1(yy)}M${r1(c + w * 0.34)} ${r1(y - 3)}V${r1(yy)}` : ""); }).join("")
    + [-8, -4, 0, 4, 8].map((d) => `M${c + d} ${yt - 14 - (d ? 0 : 2)}V${yt - 22 + Math.abs(d) * 0.4}`).join("")
    + `M${c - 9} ${G}V${G - 12}Q${c} ${G - 20} ${c + 9} ${G - 12}V${G}`;
  return L("gopuram", id, o, [["lit", o]], lines);
})();

/* Palms: one traced silhouette (luminance mask + boundary trace), re-used at a few sizes. */
const palmPts = (() => { const t = T("palm"); const p = dp(t.pts, 5); const bottom = p.filter((q) => q[1] > t.H - 40); const bx = bottom.reduce((s, q) => s + q[0], 0) / bottom.length; const top = Math.min(...p.map((q) => q[1])); return { p, bx, by: t.H - 2, hh: t.H - 2 - top }; })();
const palm = (x, h, flip = false) => { const s = h / palmPts.hh; const m = (px, py) => [r1(x + (flip ? -1 : 1) * (px - palmPts.bx) * s), r1(G - (palmPts.by - py) * s)]; return L("palm", m, poly(palmPts.p), [], "", { palm: true }); };

/* Round trees (canopy + trunk). */
function tree(cx, cy, a, b) {
  const n = 9, pts = [];
  for (let i = 0; i <= n; i++) { const t = ((200 - (220 * i) / n) * Math.PI) / 180; pts.push([cx + a * Math.cos(t), cy - b * Math.sin(t)]); }
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 1; i < pts.length; i++) { const mx = (pts[i][0] + pts[i - 1][0]) / 2, my = (pts[i][1] + pts[i - 1][1]) / 2, ox = mx - cx, oy = my - cy, k = 0.35; d += `Q${r1(mx + ox * k)} ${r1(my + oy * k)} ${r1(pts[i][0])} ${r1(pts[i][1])}`; }
  const bottom = cy + b * 0.45;
  d += `Q${r1(cx + a * 0.6)} ${r1(bottom + b * 0.25)} ${r1(cx)} ${r1(bottom)}Q${r1(cx - a * 0.6)} ${r1(bottom + b * 0.25)} ${r1(pts[0][0])} ${r1(pts[0][1])}Z`;
  return L("tree", id, d, [], `M${cx} ${G}V${r1(bottom)}M${cx} ${r1(cy + b * 0.7)}L${r1(cx - a * 0.3)} ${r1(cy + b * 0.15)}M${cx} ${r1(cy + b * 0.55)}L${r1(cx + a * 0.3)} ${r1(cy + b * 0.05)}`);
}

/* ------------------------------------------------------------------ back layer */

/* Howrah Bridge: traced top chord; deck, towers and truss diagonals generated beneath it (height x1.8). */
const howrah = (() => {
  const t = T("howrah"), prof = t.pts.filter((p) => p[1] < 296);
  const m = mapper(0, 298, 128, GB, 0.215, 0.39);
  let lines = "M0 262H900M0 270H900";
  for (let x = 30; x < 900; x += 30) { const y = r1(at(prof, x)); lines += `M${x} 262V${y}`; const x2 = x + 30; if (x2 < 900) lines += (Math.floor(x / 30) % 2 ? `M${x} 262L${x2} ${r1(at(prof, x2))}` : `M${x} ${y}L${x2} 262`); }
  lines += "M141 298V201M759 298V201M131 298V214M151 298V214M749 298V214M769 298V214";
  return L("howrah", m, poly([...prof, [899, 262], [0, 262]]), [], lines);
})();

/* Red Fort (Lahori Gate): traced, flagpole removed, mirrored about x 449. */
const redfort = (() => {
  const t = T("redfort"), A = 449, B = 500;
  const half = clip(t.pts, 72, A).filter((p) => !(p[0] >= 438 && p[1] < 300));
  const prof = symL([...half, [A, 314]], A);
  const m = mapper(72, B, 382, GB, 0.158);
  const arches = [100, 160, 220, 260].map((x) => `M${x} 500V472Q${x + 14} 450 ${x + 28} 472V500`).join("");
  return L("redfort", m, outline(prof, B), [], both(arches + "M120 380H449M150 304H232M316 300H350M330 340H449", A));
})();

/* Qutub Minar: built from the traced widths at each balcony (axis x 536). */
const qutub = (() => {
  const A = 536, B = 3623;
  const half = [[250, 3623], [290, 2420], [280, 2420], [280, 2400], [296, 2400], [349, 1720], [338, 1720], [338, 1700], [351, 1700], [396, 1190], [386, 1190], [386, 1170], [398, 1170], [443, 860], [434, 860], [434, 840], [446, 840], [450, 612], [444, 612], [444, 600], [462, 560], [500, 538], [520, 534], [528, 500], [536, 490]];
  const prof = symL(half, A).slice(1, -1);
  const m = mapper(250, B, 410, GB, 0.045);
  return L("qutub", m, outline(prof, B), [], both("M420 3623L486 600", A));
})();

/* Charminar: traced, left half mirrored about x 446. */
const charminar = (() => {
  const t = T("charminar"), A = 446, B = 1200;
  const prof = symL(clip(t.pts, 30, A), A);
  const m = mapper(30, B, 630, GB, 0.096);
  return L("charminar", m, outline(prof, B), [], "M330 1200V1060C330 1000 400 965 446 955C492 965 562 1000 562 1060V1200M245 610H647M245 700H647M245 790H647" + both("M40 790H105M52 548H100M62 470H100M77 330H100M91 196H190", A));
})();

/* Mysore Palace: traced skyline, arcade arches added along the base. */
const mysore = (() => {
  const t = T("mysore"), B = 590;
  const prof = clip(t.pts, 0, 700);
  const m = mapper(0, B, 786, GB, 0.145);
  let lines = "M0 380H700";
  for (let x = 20; x < 680; x += 60) lines += `M${x} 590V545Q${x + 20} 515 ${x + 40} 545V590`;
  return L("mysore", m, outline(prof, B), [], lines);
})();

/* Amber Fort on its hill: traced, a pole removed. */
const amber = (() => {
  const t = T("amber"), B = 460;
  const prof = clip(t.pts, 130, 899).map(([x, y]) => [x, x >= 420 && x <= 480 && y < 313 ? 313 : y]);
  const m = mapper(130, B, 868, 254, 0.17);
  return L("amber", m, outline(prof, B), [], "M130 330H899M350 460V380Q385 340 420 380V460M560 400H899", { hill: "M840 268C862 254 884 252 906 254C940 256 970 252 1000 250" });
})();

/* ------------------------------------------------------------------ output */

/* ------------------------------------------------------------------ layout: one row, nothing overlaps */

const nums = (d) => (d.match(/-?\d*\.?\d+/g) || []).map(Number);
const xRange = (l) => { const n = nums(l.o + l.faces.map((f) => f.d).join("") + l.lines); const xs = n.filter((_, k) => k % 2 === 0); return [Math.min(...xs), Math.max(...xs)]; };
/** Moves a landmark so its left edge is at X, scaled by k about its ground line g0 (which lands on gNew). */
function place(l, X, k, g0 = G, gNew = G) {
  const [x0] = xRange(l);
  const m = (x, y) => [r1(X + (x - x0) * k), r1(gNew - (g0 - y) * k)];
  const out = { ...l, o: tp(m, l.o), faces: l.faces.map((f) => ({ ...f, d: tp(m, f.d) })), lines: l.lines ? tp(m, l.lines) : "" };
  if (l.shadow) { const [cx, cy] = m(l.shadow.cx, l.shadow.cy); out.shadow = { cx, cy, rx: r1(l.shadow.rx * k), ry: l.shadow.ry }; }
  delete out.hill;
  return out;
}
const GAP = 8;
let cursor = 0;
const row = [];
const add = (l, k, g0 = G, lift = 0) => { const [x0, x1] = xRange(l); row.push(place(l, cursor, k, g0, G - lift)); cursor += (x1 - x0) * k + GAP; };
const addPalm = (h, flip = false) => { const t = palm(0, h, flip); const [x0, x1] = xRange(t); row.push(place(t, cursor, 1)); cursor += x1 - x0 + 4; };
const addTree = (a, b) => { const t = tree(0, G - b * 1.9, a, b); const [x0, x1] = xRange(t); row.push(place(t, cursor, 1)); cursor += x1 - x0 + 6; };

add(seaLink, 0.72);
const waterEnd1 = cursor;
add(howrah, 0.62, GB);
const waterEnd = cursor - GAP;
addPalm(58);
add(lotus, 0.86);
add(qutub, 1.05, GB);
add(redfort, 0.72, GB);
addTree(15, 12);
add(taj, 0.96);
const sunX = cursor + 30;
add(charminar, 0.92, GB);
add(gate, 1);
const poolX = cursor;
add(golden, 0.95);
const poolEnd = cursor - GAP;
add(mysore, 0.74, GB);
addPalm(56, true);
const hillX = cursor - 6;
add(amber, 0.68, 254, 10);
const hillEnd = cursor - GAP + 6;
add(gopuram, 1.05);
addPalm(68);
const W = Math.ceil(cursor);
const hill = `M${r1(hillX)} ${G}C${r1(hillX + 14)} ${G - 10} ${r1(hillX + 30)} ${G - 11} ${r1(hillX + 50)} ${G - 10.5}C${r1(hillEnd - 40)} ${G - 10} ${r1(hillEnd - 14)} ${G - 10} ${r1(hillEnd)} ${G}`;
const scene = { W, waterEnd, poolX, poolEnd, sunX: r1(sunX), hill, ground: `M${r1(waterEnd)} ${G}H${r1(poolX)}M${r1(poolEnd)} ${G}H${W}` };
void waterEnd1;

const header = `/* Generated by scripts/skyline/build.mjs from photo traces in scripts/skyline/traces. Do not edit by hand. */
export type Face = { g: string; d: string };
export type Landmark = { name: string; o: string; faces: Face[]; lines: string; gold?: boolean; palm?: boolean; shadow?: { cx: number; cy: number; rx: number; ry: number } };
`;
fs.writeFileSync(new URL("../../components/skyline-data.ts", import.meta.url), header + `export const ROW: Landmark[] = ${JSON.stringify(row)};\nexport const SCENE = ${JSON.stringify(scene)};\n`);
console.log("ok", W, "wide", JSON.stringify(row).length, "bytes");
