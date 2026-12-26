import type { CSSProperties, ReactNode } from "react";
import type { ChapterId } from "@/lib/story";

/*
 * The drawing for Home's event story: one room, its furniture and effects, and the people in it. Flat fills with a
 * dark outline; every colour is a --sc-* token from app/styles/likes.css (an afternoon in light, an evening in dark).
 * People are drawn at the origin with their feet (or seat) at 0,0 and placed by a CSS transform, so moving between
 * chapters is a transition the browser runs on the compositor. Which effect shows is decided in CSS from the board's
 * data-ch / data-ci / data-acted / data-slide attributes, so a chapter change re-renders very little.
 * No real person, logo, word or number is drawn.
 */
const v = (t: string) => `var(--sc-${t})`;
const LN = "sc-ln";
type Tone = "s1" | "s2" | "s3" | "s4" | "s5";
type Hair = "short" | "bun" | "long" | "curly" | "bob" | "turban" | "hijab";
type Outfit = "tee" | "shirt" | "kurta" | "kurti" | "saree";
export type Pose = "down" | "wave" | "point" | "pointR" | "shakeR" | "shakeL" | "hold" | "pour" | "reach" | "raise" | "give" | "phone";
/**
 * How someone looks: skin from light (s1) to deep (s5), hair or head covering, clothes, and small personal details.
 * `wear` is the colour of a turban, hijab or saree drape; `h` is height (1 = average) and `wide` a broader build.
 */
type Look = {
  skin: Tone; shirt: string; hair: Hair; outfit: Outfit; wear?: string; grey?: boolean; beard?: boolean | "stubble"; glasses?: boolean;
  h?: number; wide?: boolean; wheel?: boolean; staff?: boolean;
};

function Head({ y, r, look }: { y: number; r: number; look: Look }) {
  const { skin, hair, grey, beard, glasses, wear } = look;
  const hc = v(grey ? "grey" : "hair");
  return (
    <g className="hd">
      {hair === "hijab" && <path d={`M${-r - 6} ${y + r + 14}q-4-${2 * r + 22} ${r + 6}-${2 * r + 24}q${r + 10} 2 ${r + 6} ${2 * r + 24}z`} fill={v(wear ?? "charcoal")} className={LN} />}
      {hair === "long" && <rect x={-r - 2} y={y - 4} width={2 * r + 4} height={r * 2.1} rx={r * 0.6} fill={hc} />}
      {hair === "curly" && [-1, 0, 1].map((k) => <circle key={k} cx={k * r * 0.75} cy={y - r * 0.75} r={r * 0.55} fill={hc} />)}
      {hair === "bob" && <rect x={-r - 3} y={y - r - 1} width={2 * r + 6} height={r * 1.7} rx={r * 0.7} fill={hc} />}
      {hair !== "hijab" && hair !== "turban" && <circle cy={y - 3} r={r + 2} fill={hc} />}
      {hair === "bun" && <circle cy={y - r - 6} r={r * 0.45} fill={hc} />}
      <circle cy={y + 2} r={r - 1} fill={v(skin)} className={LN} />
      {hair === "hijab" && <path d={`M${-r + 1} ${y - 2}q${r - 1}-${r * 0.75} ${2 * r - 2} 0`} stroke={v(wear ?? "charcoal")} strokeWidth={5} fill="none" />}
      {hair === "turban" && (
        <g>
          <path d={`M${-r - 2} ${y}C${-r - 4} ${y - r - 6} ${-r * 0.5} ${y - r - 15} 0 ${y - r - 16}C${r * 0.5} ${y - r - 15} ${r + 4} ${y - r - 6} ${r + 2} ${y}Q0 ${y - 7} ${-r - 2} ${y}z`} fill={v(wear ?? "a3")} className={LN} />
          <path d={`M${-r + 2} ${y - 4}L0 ${y - r - 4}L${r - 2} ${y - 4}M${-r + 1} ${y - 12}L${-2} ${y - r - 12}M${r - 1} ${y - 12}L2 ${y - r - 12}`} className={LN} fill="none" />
        </g>
      )}
      {beard === "stubble" && <path d={`M${-r + 3} ${y + 3}q1 ${r * 0.75} ${r - 3} ${r * 0.8}q${r - 4}-0.05 ${r - 3}-${r * 0.8}q-${r * 0.5} ${r * 0.4}-${r - 3} ${r * 0.4}q-${r * 0.5} 0-${r - 3}-${r * 0.4}z`} fill={hc} opacity=".6" />}
      {beard === true && <path d={`M${-r + 2} ${y + 2}q0 ${r + 4} ${r - 2} ${r + 4}q${r - 2} 0 ${r - 2}-${r + 4}q-${r * 0.4} ${r * 0.45}-${r - 2} ${r * 0.45}q-${r * 0.6} 0-${r - 2}-${r * 0.45}z`} fill={hc} />}
      <g className="eyes">
        <circle cx={-r * 0.35} cy={y + 1} r={1.6} fill={v("ink")} />
        <circle cx={r * 0.35} cy={y + 1} r={1.6} fill={v("ink")} />
      </g>
      {glasses && <path d={`M${-r * 0.35 - 4.5} ${y + 1}a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M${r * 0.35 - 4.5} ${y + 1}a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0-9 0M${-r * 0.35 + 4.5} ${y}h${r * 0.7 - 9}`} stroke={v("ink")} strokeWidth={1.6} fill="none" />}
      <path d={`M${-r * 0.3} ${y + r * 0.42}q${r * 0.3} ${r * 0.28} ${r * 0.6} 0`} stroke={beard === true ? v("paper") : undefined} className={beard === true ? undefined : LN} strokeWidth={beard === true ? 1.6 : undefined} fill="none" />
    </g>
  );
}

/** Clothes on a standing body, drawn over the legs (a kurta or saree hangs lower than a T-shirt). */
function Clothes({ look }: { look: Look }) {
  const { shirt, outfit, wear, wide } = look;
  const w = wide ? 48 : 42, x = -w / 2, c = v(shirt);
  if (outfit === "saree") return (
    <g>
      <path d={`M${x + 2} -58L${x - 6} -6H${-x + 6}L${-x - 2} -58z`} fill={v(wear ?? "a2")} className={LN} />
      <path d="M-6 -56l-3 48M6 -56l3 48" className="sc-faint-ln" />
      <rect x={x} y={-128} width={w} height={72} rx={14} fill={c} className={LN} />
      <path d={`M${x + 4} -126L${-x} -64L${-x} -78L${x + 16} -128z`} fill={v(wear ?? "a2")} className={LN} />
    </g>
  );
  const len = outfit === "kurta" ? 98 : outfit === "kurti" ? 92 : 76;
  return (
    <g>
      <rect x={x} y={-128} width={w} height={len} rx={14} fill={c} className={LN} />
      {outfit === "shirt" && <path d="M-8 -127l8 9 8-9M0 -118v58" className={LN} fill="none" />}
      {(outfit === "kurta" || outfit === "kurti") && <path d={`M0 -127v24M${x + 3} ${-128 + len - 18}v16M${-x - 3} ${-128 + len - 18}v16`} className={LN} fill="none" />}
      {outfit === "tee" && <path d="M-7 -127q7 7 14 0" className={LN} fill="none" />}
    </g>
  );
}

const ARMS: Record<string, [string, number, number]> = {
  downL: ["M-17 -116L-25 -64", -25, -60], downR: ["M17 -116L25 -64", 25, -60],
  waveL: ["M-16 -116L-35 -132L-31 -162", -31, -168],
  pointL: ["M-16 -116L-43 -106L-67 -112", -71, -113], pointR: ["M16 -116L43 -106L67 -112", 71, -113],
  shakeR: ["M16 -116L30 -88L42 -80", 46, -80], shakeL: ["M-16 -116L-30 -88L-42 -80", -46, -80],
  give: ["M-16 -116L-34 -98L-50 -100", -54, -100],
  hold: ["M17 -116L25 -82L8 -72", 8, -72], pour: ["M16 -116L36 -100L52 -104", 56, -104], reach: ["M-16 -116L-34 -90L-48 -84", -52, -82],
};
function Arm({ k, shirt, skin, cls }: { k: keyof typeof ARMS; shirt: string; skin: Tone; cls?: string }) {
  const [d, hx, hy] = ARMS[k];
  return (
    <g className={cls}>
      <path d={d} stroke={v(shirt)} strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={hx} cy={hy} r={5.5} fill={v(skin)} className={LN} />
    </g>
  );
}

/** Standing, seen from the front, feet at 0,0. */
function Stand({ look, pose }: { look: Look; pose: Pose }) {
  const { skin, shirt, staff } = look;
  const left = pose === "wave" ? "waveL" : pose === "point" ? "pointL" : pose === "shakeL" ? "shakeL" : pose === "reach" ? "reach" : pose === "give" ? "give" : "downL";
  const right = pose === "pointR" ? "pointR" : pose === "shakeR" ? "shakeR" : pose === "hold" ? "hold" : pose === "pour" ? "pour" : "downR";
  const moving = (k: string) => (k === "waveL" ? "arm-wave" : k === "pointL" || k === "pointR" ? "arm-point" : k.startsWith("shake") ? "arm-shake" : k === "reach" || k === "pour" ? "arm-reach" : undefined);
  return (
    <g>
      <ellipse className="shadow" cx={0} cy={2} rx={28} ry={5} fill={v("shade")} />
      <g className="lg a"><rect x={-18} y={-62} width={17} height={60} rx={4} fill={v("pants")} className={LN} /><ellipse cx={-10} cy={0} rx={9} ry={4} fill={v("ink")} /></g>
      <g className="lg b"><rect x={1} y={-62} width={17} height={60} rx={4} fill={v("pants")} className={LN} /><ellipse cx={10} cy={0} rx={9} ry={4} fill={v("ink")} /></g>
      <g className="bd">
        <Clothes look={look} />
        <g className={staff ? "bdg is-staff" : "bdg"}>
          <path d="M-9 -126L0 -98L9 -126" className={LN} fill="none" />
          <rect x={-8} y={-100} width={16} height={20} rx={3} fill={v("paper")} className={LN} />
          <path d="M0 -84s-5-3.5-5-7a2.8 2.8 0 0 1 5-1.6 2.8 2.8 0 0 1 5 1.6c0 3.5-5 7-5 7z" fill={staff ? v("a1") : v("a2")} />
        </g>
        <Arm k={left} shirt={shirt} skin={skin} cls={moving(left)} />
        <Arm k={right} shirt={shirt} skin={skin} cls={moving(right)} />
        {pose === "give" && <g className="held-badge"><rect x={-64} y={-118} width={16} height={20} rx={3} fill={v("paper")} className={LN} /><path d="M-56 -104s-4-2.6-4-5.2a2.2 2.2 0 0 1 4-1.2 2.2 2.2 0 0 1 4 1.2c0 2.6-4 5.2-4 5.2z" fill={v("a2")} /></g>}
        <g className="tote"><path d="M20 -64q5-14 10 0" className={LN} fill="none" /><rect x={14} y={-64} width={24} height={28} rx={3} fill={v("paper")} className={LN} /><path d="M26 -56l5 3v6l-5 3-5-3v-6z" fill="none" stroke={v("a1")} strokeWidth={1.8} /></g>
        {pose === "hold" && <g className="cup"><rect x={1} y={-88} width={13} height={15} rx={3} fill={v("paper")} className={LN} /><path d="M5 -92q-3-5 0-10M10 -92q3-5 0-10" className={`${LN} steam`} fill="none" /></g>}
        <rect x={-5} y={-136} width={10} height={10} fill={v(skin)} />
        <Head y={-148} r={16} look={look} />
      </g>
    </g>
  );
}

/** Seated, seen from behind, seat line at 0. The chair's back is drawn over the person, matching the room's chair. */
function Seated({ look, pose }: { look: Look; pose: Pose }) {
  const { skin, shirt, hair, grey, wear, outfit } = look;
  const hc = v(grey ? "grey" : "hair");
  return (
    <g className="bd">
      {pose === "phone" && (
        <g className="arm-phone">
          <path d="M22 -60L34 -100L28 -132" stroke={v(shirt)} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <rect x={16} y={-160} width={22} height={34} rx={4} fill={v("charcoal")} className={LN} />
          <rect x={19} y={-156} width={16} height={24} rx={2} fill={v("a2")} />
          <circle cx={28} cy={-128} r={7} fill={v(skin)} className={LN} />
        </g>
      )}
      {pose === "raise" && (
        <g className="arm-raise">
          <path d="M22 -60L36 -114L40 -160" stroke={v(shirt)} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <circle cx={40} cy={-166} r={7} fill={v(skin)} className={LN} />
        </g>
      )}
      <rect x={-30} y={-74} width={60} height={88} rx={18} fill={v(shirt)} className={LN} />
      {outfit === "saree" && <path d="M-26 -70L26 -10V8L-30 -56z" fill={v(wear ?? "a2")} className={LN} />}
      <rect x={-7} y={-84} width={14} height={12} fill={v(skin)} />
      {hair === "long" && <rect x={-21} y={-116} width={42} height={50} rx={15} fill={hc} />}
      {hair === "hijab" ? <g><path d="M-30 -56q-6-62 30-62q36 0 30 62z" fill={v(wear ?? "charcoal")} className={LN} /><path d="M-20 -72q20 10 40 0M-16 -96q16 8 32 0" className="sc-faint-ln" /></g>
        : hair === "turban" ? <g><ellipse cy={-100} rx={22} ry={25} fill={v(wear ?? "a3")} className={LN} /><path d="M-19 -92L14 -118M-20 -104L6 -123M-12 -80L20 -106" className={LN} fill="none" /></g>
        : <circle cy={-95} r={21} fill={hc} className={LN} />}
      {hair === "bob" && <rect x={-23} y={-104} width={46} height={30} rx={12} fill={hc} />}
      {hair === "bun" && <circle cy={-118} r={9} fill={hc} className={LN} />}
      {hair === "curly" && [-1, 1].map((k) => <circle key={k} cx={k * 17} cy={-121} r={10.5} fill={hc} />)}
      {!look.wheel && <ChairBack />}
    </g>
  );
}

export function ChairBack() {
  return (
    <g>
      <rect x={-36} y={-26} width={72} height={44} rx={8} fill={v("wood")} className={LN} />
      <path d="M-30 18v60M30 18v60" className={`${LN} sc-thick`} />
    </g>
  );
}

/** A wheelchair user, from the front (stand) or from behind (sit). */
function Wheel({ look, back, pose }: { look: Look; back: boolean; pose: Pose }) {
  const { skin, shirt } = look;
  if (back) {
    return (
      <g>
        <ellipse cx={-38} cy={26} rx={8} ry={36} fill={v("charcoal")} className={LN} />
        <ellipse cx={38} cy={26} rx={8} ry={36} fill={v("charcoal")} className={LN} />
        <Seated look={look} pose={pose} />
        <rect x={-32} y={-18} width={64} height={44} rx={6} fill={v("a3")} className={LN} />
        <path d="M-30 -18v-24M30 -18v-24" className={`${LN} sc-thick`} />
      </g>
    );
  }
  return (
    <g>
      <rect x={-30} y={-70} width={60} height={64} rx={8} fill={v("a3")} className={LN} />
      <g className="bd">
        <rect x={-21} y={-96} width={42} height={70} rx={14} fill={v(shirt)} className={LN} />
        <rect x={-17} y={-30} width={15} height={56} rx={4} fill={v("pants")} className={LN} />
        <rect x={2} y={-30} width={15} height={56} rx={4} fill={v("pants")} className={LN} />
        <path d="M-17 -84L-26 -40M17 -84L26 -40" stroke={v(shirt)} strokeWidth={11} strokeLinecap="round" />
        <circle cx={-26} cy={-38} r={5.5} fill={v(skin)} className={LN} /><circle cx={26} cy={-38} r={5.5} fill={v(skin)} className={LN} />
        <g className="bdg"><path d="M-9 -94L0 -68L9 -94" className={LN} fill="none" /><rect x={-8} y={-70} width={16} height={20} rx={3} fill={v("paper")} className={LN} /></g>
        <rect x={-5} y={-104} width={10} height={10} fill={v(skin)} />
        <Head y={-116} r={16} look={look} />
      </g>
      <ellipse className="shadow" cx={0} cy={30} rx={52} ry={6} fill={v("shade")} />
      <ellipse cx={-40} cy={-8} rx={9} ry={36} fill={v("charcoal")} className={LN} />
      <ellipse cx={40} cy={-8} rx={9} ry={36} fill={v("charcoal")} className={LN} />
      <ellipse cx={-10} cy={30} rx={9} ry={4} fill={v("ink")} /><ellipse cx={10} cy={30} rx={9} ry={4} fill={v("ink")} />
    </g>
  );
}

/* ---------- the cast ---------- */
type Spot = { x: number; y: number; m: "stand" | "sit" | "off"; p?: Pose; s?: number };
export type Step = ChapterId;
type Member = { id: string; look: Look; at: Record<Step, Spot>; pre?: Partial<Record<Step, Spot>> };
/** Nearer the front of the room is a little bigger. */
export const depth = (y: number) => +(0.7 + (y - 400) * 0.0017).toFixed(3);
const OFF: Spot = { x: 125, y: 470, m: "off", s: 0.78 };
const st = (x: number, y: number, p: Pose = "down", s?: number): Spot => ({ x, y, m: "stand", p, s });
const sit = (x: number, y: number, p: Pose = "down", s?: number): Spot => ({ x, y, m: "sit", p, s });
const STAGE = 0.78;

/** Draw order matters (SVG has no z-index): earlier members are behind later ones. The check-in desk sits after the host, who stands behind it. */
export const CAST: readonly Member[] = [
  { id: "host", look: { skin: "s4", shirt: "a1", hair: "bun", outfit: "kurti", staff: true, wide: true },
    at: { arrive: st(250, 470, "wave"), checkin: st(356, 462), session: st(250, 500), questions: st(250, 500),
      networking: st(450, 556, "wave"), food: st(560, 596, "hold"), photo: st(500, 520), goodbye: st(356, 462, "wave") },
    pre: { checkin: st(356, 462, "give"), goodbye: st(356, 462, "give") } },
  { id: "g1", look: { skin: "s3", shirt: "paper", hair: "turban", wear: "maroon", beard: true, grey: true, outfit: "shirt", h: 1.05 },
    at: { arrive: st(990, 600), checkin: st(960, 604), session: sit(525, 540), questions: sit(525, 540),
      networking: st(520, 600, "shakeR"), food: st(610, 604, "hold"), photo: st(565, 520), goodbye: OFF },
    pre: { arrive: OFF, networking: st(500, 600), goodbye: st(470, 560) } },
  { id: "g3", look: { skin: "s1", shirt: "charcoal", hair: "short", glasses: true, outfit: "tee", h: 0.96 },
    at: { arrive: st(1070, 600), checkin: st(1040, 604), session: sit(720, 540, "phone"), questions: sit(720, 540),
      networking: st(612, 600, "shakeL"), food: st(664, 598), photo: st(630, 520), goodbye: OFF },
    pre: { arrive: OFF, networking: st(632, 600), goodbye: st(560, 548) } },
  { id: "speaker", look: { skin: "s2", shirt: "paper", hair: "short", beard: "stubble", glasses: true, outfit: "shirt" },
    at: { arrive: st(612, 438, "down", STAGE), checkin: st(612, 438, "down", STAGE), session: st(612, 438, "pointR", STAGE), questions: st(612, 438, "down", STAGE),
      networking: st(820, 556), food: st(780, 612, "hold"), photo: st(695, 520), goodbye: st(612, 438, "down", STAGE) } },
  { id: "g7", look: { skin: "s4", shirt: "green", hair: "hijab", wear: "maroon", outfit: "kurti" },
    at: { arrive: OFF, checkin: OFF, session: sit(474, 602), questions: sit(474, 602),
      networking: st(1000, 566), food: st(1095, 520, "reach"), photo: st(760, 520), goodbye: OFF },
    pre: { goodbye: st(640, 560) } },
  { id: "g5", look: { skin: "s3", shirt: "leaf", hair: "short", grey: true, glasses: true, outfit: "shirt", wheel: true },
    at: { arrive: OFF, checkin: st(150, 548), session: sit(578, 602), questions: sit(578, 602),
      networking: st(1068, 622), food: st(840, 626), photo: st(560, 612), goodbye: OFF },
    pre: { goodbye: st(520, 612) } },
  { id: "g6", look: { skin: "s5", shirt: "cream", hair: "short", beard: "stubble", outfit: "kurta", h: 1.06, wide: true },
    at: { arrive: OFF, checkin: OFF, session: sit(668, 602), questions: sit(668, 602, "raise"),
      networking: st(756, 612, "hold"), food: st(896, 618, "hold"), photo: st(650, 612, "wave"), goodbye: OFF },
    pre: { questions: sit(668, 602), goodbye: st(610, 616) } },
  { id: "g2", look: { skin: "s1", shirt: "maroon", hair: "long", outfit: "kurti" },
    at: { arrive: OFF, checkin: st(236, 530), session: sit(760, 602), questions: sit(760, 602, "raise"),
      networking: st(884, 620), food: st(885, 520, "pour"), photo: st(725, 612), goodbye: OFF },
    pre: { food: st(885, 520), questions: sit(760, 602), goodbye: st(700, 610) } },
  { id: "g4", look: { skin: "s5", shirt: "mustard", hair: "curly", outfit: "kurti", h: 0.94 },
    at: { arrive: st(300, 540), checkin: st(330, 560), session: sit(860, 602), questions: sit(860, 602),
      networking: st(1140, 594), food: st(960, 548, "hold"), photo: st(800, 612), goodbye: OFF },
    pre: { arrive: OFF, goodbye: st(420, 552) } },
  { id: "organiser", look: { skin: "s2", shirt: "a1", hair: "bun", glasses: true, outfit: "saree", wear: "maroon", staff: true, h: 0.97 },
    at: { arrive: st(1190, 540), checkin: st(1190, 540, "point"), session: st(1190, 540), questions: st(1190, 540),
      networking: st(1236, 520), food: st(1190, 540), photo: st(870, 612), goodbye: st(230, 520, "wave") },
    pre: { goodbye: st(1190, 540) } },
];

export function spotOf(m: Member, ch: Step, acted: boolean): Spot {
  return (!acted && m.pre?.[ch]) || m.at[ch];
}

export type Walk = { id: number; delay: number; dur: number; steps: number; dir: 1 | -1; enter: boolean; exit: boolean; rise?: boolean; sitdown?: boolean };
/** One person. `walk` is set while they travel: the move lasts `dur`, the legs take `steps` steps in that time. */
export function Person({ m, spot, walk, layer }: { m: Member; spot: Spot; walk?: Walk; layer?: string }) {
  const k = (spot.s ?? depth(spot.y)) * (m.look.h ?? 1);
  const style = {
    transform: `translate(${spot.x}px, ${spot.y}px) scale(${k})`,
    ...(walk && {
      transitionDuration: `${walk.dur}ms, 350ms`,
      transitionDelay: `${walk.delay}ms, ${walk.exit ? walk.delay + walk.dur - 350 : walk.delay}ms`,
      "--wd": `${walk.delay}ms`, "--st": `${Math.round(walk.dur / walk.steps)}ms`, "--n": walk.steps, "--half": walk.steps / 2, "--dx": walk.dir,
      "--sd": `${walk.delay + walk.dur}ms`, "--wdur": `${walk.dur}ms`,
    }),
  } as CSSProperties;
  const pose = spot.p ?? "down";
  return (
    <g className={`who ${m.id}${walk ? ` mv mv${walk.id % 2}${walk.rise ? " rise" : ""}${walk.sitdown ? " sitdown" : ""}` : ""}${layer ? ` ${layer}` : ""}`} data-m={spot.m} data-dir={walk ? (walk.dir < 0 ? "l" : "r") : undefined} style={style}>
      <g className="v-stand">{m.look.wheel ? <Wheel look={m.look} back={false} pose={pose} /> : <Stand look={m.look} pose={spot.m === "sit" ? "down" : pose} />}</g>
      <g className="v-sit">{m.look.wheel ? <Wheel look={m.look} back pose={pose} /> : <Seated look={m.look} pose={pose} />}</g>
    </g>
  );
}

/* ---------- the room ---------- */
const Spark = ({ x, y, r = 8, cls = "" }: { x: number; y: number; r?: number; cls?: string }) => (
  <path className={cls} d={`M${x} ${y - r}l${r * 0.28} ${r * 0.72} ${r * 0.72} ${r * 0.28}-${r * 0.72} ${r * 0.28}-${r * 0.28} ${r * 0.72}-${r * 0.28}-${r * 0.72}-${r * 0.72}-${r * 0.28} ${r * 0.72}-${r * 0.28}z`} fill={v("a1")} />
);
const Heart = ({ x, y, k = 1, cls = "", fill = "a1" }: { x: number; y: number; k?: number; cls?: string; fill?: string }) => (
  <path className={cls} d={`M${x} ${y}s${-14 * k}-${8.5 * k}-${14 * k}-${17 * k}a${7.5 * k} ${7.5 * k} 0 0 1 ${14 * k}-${3.6 * k} ${7.5 * k} ${7.5 * k} 0 0 1 ${14 * k} ${3.6 * k}c0 ${8.5 * k}-${14 * k} ${17 * k}-${14 * k} ${17 * k}z`} fill={v(fill)} />
);
function Slide({ id, children }: { id: string; children: ReactNode }) {
  return <g className={`sl sl-${id}`}>{children}</g>;
}

export function Room({ logo, aws }: { logo: string; aws: string | null }) {
  // pennants hang from the string (a quadratic curve, so y is exact), none on the lamp cords
  const flags = Array.from({ length: 27 }, (_, i) => 14 + i * 47).filter((x) => Math.abs(x - 1045) > 22 && Math.abs(x - 1190) > 22).map((x, i) => {
    const t = (x % 640) / 640, y = 26 + 48 * t * (1 - t) * (x < 640 ? 1 : -1);
    return <path key={x} d={`M${x - 10} ${y}h20l-10 20z`} fill={v(["a1", "a2", "paper"][i % 3])} className={LN} />;
  });
  const nodes = [[560, [176, 214, 252]], [650, [140, 180, 220, 260]], [740, [184, 236]]] as const;
  const pts = nodes.map(([x, ys]) => ys.map((y) => [x, y] as const));
  return (
    <g>
      <rect width="1280" height="470" fill={v("wall")} />
      <rect y="398" width="1280" height="72" fill={v("wall2")} />
      <rect y="470" width="1280" height="190" fill={v("floor")} />
      <path d="M0 470h1280M0 530h1280M0 600h1280" className="sc-faint" />

      {/* window: afternoon sun in light, moon and stars in dark */}
      <g>
        <rect x="876" y="92" width="118" height="128" rx="6" fill={v("sky")} className={LN} />
        <circle className="day" cx="950" cy="200" r="20" fill={v("sun")} />
        <g className="night">
          <path d="M958 116a18 18 0 1 0 14 28a14 14 0 1 1 -14 -28z" fill={v("paper")} />
          {[[896, 120], [918, 150], [906, 186], [976, 190], [940, 104]].map(([x, y], i) => <circle key={i} className="star" cx={x} cy={y} r="2" fill={v("paper")} style={{ "--i": i } as CSSProperties} />)}
        </g>
        <path d="M935 92v128M876 156h118" className={LN} />
        <rect x="870" y="218" width="130" height="10" rx="4" fill={v("wood")} className={LN} />
      </g>

      <path d="M0 26q320 24 640 0t640 0" className={LN} fill="none" />
      {flags}

      {/* lamps */}
      {[1045, 1190].map((x) => (
        <g key={x}>
          <path d={`M${x} 0v66`} className={LN} />
          <path className="mo-glow" d={`M${x - 30} 98L${x - 90} 260h180L${x + 30} 98z`} fill={v("glow")} />
          <path d={`M${x - 26} 98a26 30 0 0 1 52 0z`} fill={v("a2")} className={LN} />
          <circle cx={x} cy={100} r="6" fill={v("paper")} />
        </g>
      ))}

      {/* clock: ten to the hour while people arrive, on the hour when the session starts; the hands swap, never turn */}
      <g>
        <circle cx="360" cy="150" r="40" fill={v("paper")} className={`${LN} sc-thick`} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <path key={i} className={i % 3 ? LN : `${LN} sc-thick`} d={`M${360 + 31 * Math.sin(a)} ${150 - 31 * Math.cos(a)}L${360 + 36 * Math.sin(a)} ${150 - 36 * Math.cos(a)}`} />;
        })}
        <path d="M360 150L351 166" className={`${LN} sc-thick`} />
        <path className={`mh-early ${LN} sc-thick`} d="M360 150L334 135" />
        <path className={`mh-on ${LN} sc-thick`} d="M360 150V120" />
        <path className={`mh-late ${LN} sc-thick`} d="M360 150H330" />
        <circle cx="360" cy="150" r="4" fill={v("a1")} />
        <path className="fx-tick" d="M318 104l-8-8M402 104l8-8M360 98v-10" stroke={v("a1")} strokeWidth="4" strokeLinecap="round" />
      </g>

      {/* the door: closed until someone opens it */}
      <g>
        <rect x="52" y="172" width="146" height="300" rx="6" fill={v("wood")} className={LN} />
        <rect x="64" y="184" width="122" height="286" fill={v("outside")} className={LN} />
        <path className="day" d="M64 400q60-30 122-10v80H64z" fill={v("sun")} opacity=".35" />
        <g className="fx-door">
          <rect x="64" y="184" width="122" height="286" fill={v("wood2")} className={LN} />
          <rect x="80" y="204" width="90" height="110" rx="4" fill="none" className={LN} />
          <rect x="80" y="330" width="90" height="120" rx="4" fill="none" className={LN} />
          <circle cx="170" cy="330" r="5" fill={v("ink")} />
        </g>
        <rect x="74" y="458" width="104" height="14" rx="5" fill={v("a1")} className={LN} />
      </g>

      {/* pinboard with notes, a wall socket */}
      <g>
        <rect x="206" y="92" width="92" height="72" rx="4" fill={v("wood")} className={LN} />
        {[[214, 100, "a2"], [244, 104, "paper"], [272, 98, "a1"], [222, 132, "paper"], [254, 134, "a2"]].map(([x, y, c], i) => (
          <rect key={i} x={x as number} y={y as number} width="20" height="20" rx="2" fill={v(c as string)} className={LN} />
        ))}
        <rect x="846" y="436" width="16" height="12" rx="2" fill={v("paper")} className={LN} />
      </g>
      {/* light from the window and lamps on the floor */}
      <path className="day" d="M880 470h120l70 110H930z" fill={v("sun")} opacity=".18" />
      <ellipse className="mo-glow" cx="1110" cy="560" rx="170" ry="28" fill={v("glow")} />

      {/* poster by the organiser */}
      <g>
        <rect x="1188" y="140" width="72" height="92" rx="6" fill={v("paper")} className={LN} />
        <path d="M1224 154l22 7v16c0 16-9 27-22 34-13-7-22-18-22-34v-16z" fill={v("a2")} className={LN} />
        <Heart x={1224} y={196} k={0.64} />
      </g>

      {/* stage and screen with its slides */}
      {/* the screen: a projected slide with a soft glow and a dark frame */}
      <rect className="scr-glow" x="462" y="44" width="376" height="256" rx="22" fill={v("glow")} />
      <rect x="472" y="54" width="356" height="236" rx="10" fill={v("charcoal")} className={LN} />
      <rect x="478" y="60" width="344" height="224" rx="5" fill={v("screen")} />
      <g className="scr-net" stroke={v("slink")} strokeOpacity=".14" strokeWidth="1.5" fill={v("slink")} fillOpacity=".16">
        <path d="M486 276l22-18 26 10 20-16M814 276l-22-18-26 10-20-16" fill="none" />
        {[[486, 276], [508, 258], [534, 268], [554, 252], [814, 276], [792, 258], [766, 268], [746, 252]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" />)}
      </g>
      <Slide id="plan">
        <text className="sl-title" x="690" y="104" textAnchor="middle" fill={v("slink")} style={FONT}>Agenda</text>
        <rect x="660" y="112" width="60" height="4" rx="2" fill={v("a1")} />
        {[156, 184, 212, 240].map((y, i) => (
          <g key={y}>
            <rect x="510" y={y} width="22" height="22" rx="5" fill="none" stroke={v("slink")} strokeWidth="3" />
            <path className="tick" pathLength={1} d={`M514 ${y + 11}l5 6 10-12`} stroke={v("sl2")} strokeWidth="4" fill="none" strokeLinecap="round" style={{ "--d": i } as CSSProperties} />
            <rect x="548" y={y + 6} width={220 - i * 30} height="10" rx="5" fill={v("slink")} opacity=".8" />
          </g>
        ))}
      </Slide>
      <Slide id="net">
        <text className="sl-title" x="690" y="104" textAnchor="middle" fill={v("slink")} style={FONT}>How it learns</text>
        {pts.slice(0, -1).flatMap((col, c) => col.flatMap(([x1, y1]) => pts[c + 1].map(([x2, y2]) => (
          <path key={`${x1}${y1}${x2}${y2}`} d={`M${x1} ${y1}L${x2} ${y2}`} stroke={v("sl2")} strokeOpacity=".45" strokeWidth="2" />
        ))))}
        {pts.flat().map(([x, y], i) => <circle key={i} className="node" cx={x} cy={y} r="11" fill={i >= 7 ? v("a1") : v("sl2")} stroke={v("slink")} strokeWidth="3" style={{ "--i": i } as CSSProperties} />)}
      </Slide>
      <Slide id="code">
        <text className="sl-title" x="690" y="104" textAnchor="middle" fill={v("slink")} style={FONT}>Live demo</text>
        {[[0, 140], [24, 180], [24, 120], [48, 150], [24, 90], [0, 60]].map(([dx, w], i) => (
          <rect key={i} x={512 + dx} y={158 + i * 22} width={w} height="12" rx="6" fill={v(i % 3 === 0 ? "a1" : i % 3 === 1 ? "a2" : "paper")} opacity={i % 3 === 2 ? 0.75 : 1} />
        ))}
        <rect x="700" y="156" width="96" height="118" rx="10" fill="none" stroke={v("sl2")} strokeWidth="3" />
        <path d="M730 240l18-30 16 18 20-40" stroke={v("a1")} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Slide>
      <Slide id="flow">
        <text className="sl-title" x="690" y="104" textAnchor="middle" fill={v("slink")} style={FONT}>Architecture</text>
        {[[520, 170], [620, 130], [620, 220], [720, 170]].map(([x, y], i) => <rect key={i} x={x} y={y} width="64" height="44" rx="10" fill={i === 3 ? v("a1") : v("sl2")} />)}
        <path d="M584 192h20l12-40M584 192h20l12 50M684 152l20 30M684 242l20-40" stroke={v("slink")} strokeWidth="3" fill="none" strokeLinecap="round" />
      </Slide>
      <Slide id="ask">
        <text className="sl-title" x="690" y="104" textAnchor="middle" fill={v("slink")} style={FONT}>Your questions</text>
        <path d="M594 140h120a14 14 0 0 1 14 14v40a14 14 0 0 1-14 14h-80l-24 20v-20h-16a14 14 0 0 1-14-14v-40a14 14 0 0 1 14-14z" fill={v("sl2")} />
        <path d="M640 200h120a14 14 0 0 1 14 14v30a14 14 0 0 1-14 14h-16v18l-22-18h-82a14 14 0 0 1-14-14v-30a14 14 0 0 1 14-14z" fill={v("a1")} />
        {[634, 654, 674].map((x) => <circle key={x} cx={x} cy="174" r="5" fill={v("paper")} />)}
      </Slide>
      <ScreenLogos mark={logo} aws={aws} />
      <path d="M650 290v14" className={`${LN} sc-thick`} />
      <rect x="440" y="438" width="462" height="40" rx="6" fill={v("wood")} className={LN} />
      {/* lectern with a laptop and a water bottle */}
      <g>
        <path d="M528 382h44l-6 56h-32z" fill={v("wood2")} className={LN} />
        <path d="M530 380l8-22h26l6 22z" fill={v("charcoal")} className={LN} />
        <path className="glow-laptop" d="M540 376l5-14h16l4 14z" fill={v("a2")} opacity=".7" />
        <rect x="578" y="410" width="8" height="28" rx="3" fill={v("paper")} className={LN} />
        <path d="M570 474q120 10 260-2" stroke={v("ink")} strokeOpacity=".35" strokeWidth="2" fill="none" />
      </g>

      {/* food and drinks table */}
      <g>
        <rect x="890" y="428" width="220" height="44" rx="4" fill={v("paper")} className={LN} />
        <path d="M890 444h220" stroke={v("a1")} strokeWidth="5" />
        <rect x="912" y="372" width="36" height="56" rx="8" fill={v("a3")} className={LN} />
        <rect x="922" y="362" width="16" height="10" rx="3" fill={v("charcoal")} className={LN} />
        <path d="M948 404h8v6" className={`${LN} sc-thick`} fill="none" />
        <path className="fx-stream" d="M956 412v10" stroke={v("coffee")} strokeWidth="4" strokeLinecap="round" />
        <g>
          <rect x="948" y="414" width="16" height="14" rx="3" fill={v("paper")} className={LN} />
          <rect className="fx-fill" x="950" y="417" width="12" height="9" rx="2" fill={v("coffee")} />
        </g>
        {/* chai in small glasses, a stack of paper cups, samosas on a plate */}
        {[982, 996, 1010].map((x) => <g key={x}><path d={`M${x} 412h11l-1.5 16h-8z`} fill={v("glass")} className={LN} /><path d={`M${x + 0.6} 417h9.8l-1 11h-7.8z`} fill={v("chai")} /></g>)}
        <path d="M1020 428l2-16h10l2 16z" fill={v("paper")} className={LN} />
        <ellipse cx="1068" cy="426" rx="34" ry="7" fill={v("paper")} className={LN} />
        {[1050, 1068, 1086].map((x, i) => <path key={x} className={`${LN} snack`} d={`M${x - 10} 424L${x} ${i === 1 ? 404 : 408}L${x + 10} 424z`} fill={v("samosa")} />)}
      </g>

      {/* plant */}
      <g>
        {[[-34, -60, -20, -118], [-12, -70, 4, -132], [12, -62, 34, -112], [-40, -30, -52, -80], [30, -34, 48, -78]].map(([c1, c2, ex, ey], i) => (
          <path key={i} d={`M1276 440Q${1276 + c1} ${440 + c2} ${1276 + ex} ${440 + ey}Q${1276 + ex * 0.2} ${440 + ey * 0.55} 1276 440z`} fill={v("leaf")} className={LN} />
        ))}
        <path d="M1248 438h56l-7 34h-42z" fill={v("a3")} className={LN} />
      </g>

      {/* chairs: back row, then front row (the wheelchair space is left open); put away after the questions */}
      <g className="chairs">
      {[525, 720].map((x) => <g key={x} style={{ transform: `translate(${x}px, 540px) scale(${depth(540)})` }}><ChairBack /></g>)}
      {[474, 668, 760, 860].map((x) => <g key={x} style={{ transform: `translate(${x}px, 602px) scale(${depth(602)})` }}><ChairBack /></g>)}
      </g>
    </g>
  );
}

/*
 * The opening slide: our logo and the AWS logo on one centre line, a thin divider between, ours clearly larger. Ours
 * is set like the kit's lockup turned sideways: the bold screen emblem (public/images/brand/logo-mark-*-screen.svg,
 * made by scripts/screen-logo.mjs from the official mark) beside the name in the logo's typeface, Inter, as live
 * text in real weights. The AWS logo is the file as supplied. During the session and questions CSS moves each, with
 * one transform, to the screen's top corners (ours top left, AWS top right) and fades the divider.
 * Measured: the AWS mark fills 60 % of its box's height from 26.2 % down and 95 % of its width.
 */
const MID = 172, OX = 501, MARK_H = 64, MARK_W = MARK_H * (712 / 800);
const AWS_W = 58, AWS_BOX = AWS_W / 0.95, AWS_X = 741, AWS_Y = MID - (AWS_BOX * 0.6) / 2 - AWS_BOX * 0.262;
const corner = (fromX: number, fromY: number, toX: number, toY: number, k: number) =>
  `translate(${(toX - k * fromX).toFixed(1)}px, ${(toY - k * fromY).toFixed(1)}px) scale(${k})`;
const FONT = { fontFamily: "var(--font-inter), Inter, system-ui, sans-serif" } as CSSProperties;
function ScreenLogos({ mark, aws }: { mark: string; aws: string | null }) {
  const ox = aws ? OX : 650 - 104, top = MID - MARK_H / 2, tx = ox + MARK_W + 10;
  return (
    <g>
      <g className="scr-logo" style={{ "--corner": corner(ox, top, 488, 66, 0.5) } as CSSProperties}>
        <image href={mark} x={ox} y={top} width={MARK_W.toFixed(1)} height={MARK_H} preserveAspectRatio="xMidYMid meet" />
        <g style={FONT}>
          <text x={tx} y={MID - 18} fontSize="12" fontWeight="700" letterSpacing=".04em" fill={v("lg-ink")}>AWS</text>
          <text x={tx} y={MID + 5} fontSize="22" fontWeight="600" letterSpacing="-.01em" fill={v("lg-a")}>User Groups</text>
          <text x={tx} y={MID + 25} fontSize="16" fontWeight="600" fill={v("lg-ink")}>India AI/ML</text>
        </g>
      </g>
      {aws && (
        <>
          <path className="scr-div" d={`M724 ${MID - 24}v48`} stroke={v("lg-ink")} strokeOpacity=".25" strokeWidth="1.5" />
          <g className="scr-logo" style={{ "--corner": corner(AWS_X, AWS_Y, 780, 56, 0.55) } as CSSProperties}>
            <image href={aws} x={AWS_X} y={AWS_Y.toFixed(1)} width={AWS_BOX.toFixed(1)} height={AWS_BOX.toFixed(1)} preserveAspectRatio="xMidYMid meet" />
          </g>
        </>
      )}
    </g>
  );
}

/** The check-in desk, drawn in front of the host and behind the guests. */
export function Desk() {
  return (
    <g>
      <rect x="286" y="398" width="140" height="12" rx="4" fill={v("wood2")} className={LN} />
      <rect x="292" y="410" width="128" height="62" rx="4" fill={v("wood")} className={LN} />
      <path d="M292 430h128" stroke={v("a1")} strokeWidth="5" />
      <rect x="394" y="368" width="22" height="30" rx="4" fill={v("charcoal")} className={LN} />
      <circle className="fx-scan" cx="405" cy="380" r="6" fill={v("a1")} />
      {/* badges waiting on a tray, a laptop seen from behind, a pen pot */}
      <rect x="296" y="392" width="44" height="6" rx="2" fill={v("charcoal")} className={LN} />
      {[300, 314, 328].map((x) => <rect key={x} x={x} y="380" width="11" height="13" rx="2" fill={v("paper")} className={LN} />)}
      <path d="M346 398l6-26h34l6 26z" fill={v("charcoal")} className={LN} />
      <circle cx="369" cy="384" r="4" fill={v("a2")} opacity=".6" />
      <path d="M292 452h128" stroke={v("ink")} strokeOpacity=".2" strokeWidth="2" />
      {/* thank-you gifts, set out for goodbye: folded T-shirts, a mug, a notebook, stickers, totes */}
      <g className="swag">
        <rect x="300" y="384" width="30" height="7" rx="2" fill={v("a1")} className={LN} />
        <rect x="300" y="377" width="30" height="7" rx="2" fill={v("charcoal")} className={LN} />
        <rect x="300" y="370" width="30" height="7" rx="2" fill={v("a1")} className={LN} />
        <rect x="338" y="378" width="16" height="20" rx="2" fill={v("paper")} className={LN} />
        <path d="M354 383h4a4 4 0 0 1 0 9h-4" className={LN} fill="none" />
        <path d="M346 384l4 2.3v4.6l-4 2.3-4-2.3v-4.6z" fill="none" stroke={v("a1")} strokeWidth="1.6" />
        <rect x="366" y="390" width="22" height="8" rx="1.5" fill={v("charcoal")} className={LN} />
        {[[396, 392, "a1"], [404, 394, "a2"], [400, 386, "paper"]].map(([x, y, c], i) => <circle key={i} cx={x as number} cy={y as number} r="3.5" fill={v(c as string)} className={LN} />)}
        <path d="M304 432q6-12 12 0M330 432q6-12 12 0" className={LN} fill="none" />
        <rect x="298" y="432" width="24" height="30" rx="3" fill={v("paper")} className={LN} />
        <rect x="324" y="432" width="24" height="30" rx="3" fill={v("paper")} className={LN} />
        <path d="M310 441l5 3v6l-5 3-5-3v-6z" fill="none" stroke={v("a1")} strokeWidth="1.8" />
        <path className="fx-thanks" d="M392 352l6-8M404 354l10-4M380 348l-2-10" stroke={v("a1")} strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </g>
  );
}

/** Effects that belong to a chapter: shown or played from CSS. */
export function Effects() {
  return (
    <g>
      <g className="fx-ask"><path d="M686 392h70a12 12 0 0 1 12 12v24a12 12 0 0 1-12 12h-44l-16 14v-14h-10a12 12 0 0 1-12-12v-24a12 12 0 0 1 12-12z" fill={v("paper")} className={LN} />
        {[706, 721, 736].map((x) => <circle key={x} cx={x} cy="416" r="4" fill={v("a1")} />)}</g>
      <g className="fx-idea" transform="translate(-10 -70)">
        <circle cx="868" cy="486" r="5" fill={v("paper")} className={LN} />
        <circle cx="880" cy="466" r="8" fill={v("paper")} className={LN} />
        <path d="M876 404a22 22 0 0 1 30-14 24 24 0 0 1 40 8 20 20 0 0 1 4 38h-66a18 18 0 0 1-8-32z" fill={v("paper")} className={LN} />
        <path d="M890 430l18-16 10 8 18-18" stroke={v("a1")} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Spark x={958} y={400} r={9} />
      </g>
      <Heart x={440} y={528} cls="fx-heart" />
      <Spark x={566} y={470} r={10} cls="fx-spark" />
      <path className="fx-beam" d="M400 384L342 462" stroke={v("a1")} strokeWidth="5" strokeLinecap="round" strokeDasharray="2 9" />
      <Heart x={405} y={360} k={1.1} cls="fx-badge" />
      {/* camera on a tripod for the group photo */}
      <g className="fx-camera">
        <path d="M960 500l-30 160M960 500l30 160M960 500v160" className={`${LN} sc-thick`} />
        <rect x="928" y="462" width="66" height="44" rx="8" fill={v("charcoal")} className={LN} />
        <circle cx="948" cy="484" r="13" fill={v("screen")} stroke={v("paper")} strokeWidth="3" />
        <circle className="fx-rec" cx="982" cy="472" r="4" fill={v("a1")} />
      </g>
      <g className="fx-print">
        <rect x="1034" y="474" width="150" height="150" rx="6" fill={v("paper")} className={LN} />
        <rect x="1046" y="486" width="126" height="98" rx="3" fill={v("wall2")} />
        {[1066, 1092, 1118, 1144].map((x, i) => <g key={x}><circle cx={x} cy={i % 2 ? 534 : 528} r="10" fill={v(["s1", "s2", "s3", "s4"][i])} /><rect x={x - 11} y={i % 2 ? 546 : 540} width="22" height="40" rx="8" fill={v(["a1", "a2", "a3", "a1"][i])} /></g>)}
        <Heart x={1109} y={612} k={0.6} />
      </g>
      <g className="fx-frame" fill="none" stroke={v("paper")} strokeWidth="6" strokeLinecap="round">
        <path d="M440 330v-30h30M890 300h30v30M920 640v30h-30M470 670h-30v-30" />
      </g>
    </g>
  );
}
