import { INDIA_MAINLAND } from "../india-outline";

/**
 * Small line illustrations for the five goals on /about. Decorative (aria-hidden): the goal's heading says it.
 * One style for all five: rounded 2px strokes (same on screen at any size) in --avg-line, one accent (--avg-accent), soft fills (--avg-soft, --avg-paper).
 * Colours come from `.avg-art` in app/styles/about.css, so light is charcoal/orange on cream and dark is white/violet on navy.
 * Each drawing plays a small looping story (CSS keyframes `avg-*` in about.css, transform and opacity only).
 * The shapes as drawn here are the resting frame, shown as-is under reduced motion; GoalMotion pauses the loops off screen.
 * No text, names or numbers inside the art.
 */
export type GoalArtName = "learn" | "network" | "stage" | "library" | "climb";

type Skin = 1 | 2 | 3 | 4;
type Hair = "short" | "long" | "bun";

/** Hair for a head centred on cx, cy with radius r. "long" and "bun" add a back part drawn before the head. */
function hairBack(cx: number, cy: number, r: number, hair: Hair) {
  const k = r / 9;
  if (hair === "long") return <path className="hair" d={`M${cx - 8.5 * k} ${cy + 19 * k}C${cx - 11.5 * k} ${cy + 8 * k} ${cx - 11 * k} ${cy - 10.5 * k} ${cx} ${cy - 10.5 * k}C${cx + 11 * k} ${cy - 10.5 * k} ${cx + 11.5 * k} ${cy + 8 * k} ${cx + 8.5 * k} ${cy + 19 * k}Z`} />;
  if (hair === "bun") return <circle className="hair" cx={cx + 1 * k} cy={cy - 10.5 * k} r={3.6 * k} />;
  return null;
}
function hairFront(cx: number, cy: number, r: number) {
  const k = r / 9;
  return <path className="hair" d={`M${cx - 9 * k} ${cy + 1 * k}C${cx - 9.6 * k} ${cy - 7 * k} ${cx - 4 * k} ${cy - 10 * k} ${cx + 1 * k} ${cy - 9.6 * k}C${cx + 7 * k} ${cy - 9.2 * k} ${cx + 9.8 * k} ${cy - 4 * k} ${cx + 9 * k} ${cy + 1 * k}C${cx + 7 * k} ${cy - 3.5 * k} ${cx + 2 * k} ${cy - 5.5 * k} ${cx - 3 * k} ${cy - 4.2 * k}C${cx - 6 * k} ${cy - 3.4 * k} ${cx - 8 * k} ${cy - 1.5 * k} ${cx - 9 * k} ${cy + 1 * k}Z`} />;
}

/** Head and shoulders of a person, centred on x, head top at y. The head sits in its own group so it can nod. */
function Person({ x, y, skin, hair, shirt = "p", headClass }: { x: number; y: number; skin: Skin; hair: Hair; shirt?: string; headClass?: string }) {
  return (
    <>
      {hair === "long" && hairBack(x, y + 9, 9, hair)}
      <path className={shirt} d={`M${x - 16} ${y + 46}C${x - 16} ${y + 30} ${x - 8} ${y + 23} ${x} ${y + 23}C${x + 8} ${y + 23} ${x + 16} ${y + 30} ${x + 16} ${y + 46}`} />
      <g className={headClass}>
        {hair === "bun" && hairBack(x, y + 9, 9, hair)}
        <circle className={`sk${skin}`} cx={x} cy={y + 9} r="9" />
        {hairFront(x, y + 9, 9)}
      </g>
    </>
  );
}

/** A spot on the India outline, in the outline's own 420 x 470 space (same projection as IndiaMap). */
const CITY: Record<string, [number, number]> = {
  delhi: [138, 136], mumbai: [80, 271], bengaluru: [143, 357], kolkata: [288, 221], hyderabad: [155, 295], guwahati: [332, 171],
};
const LINKS: [string, string][] = [
  ["delhi", "mumbai"], ["delhi", "kolkata"], ["kolkata", "guwahati"], ["mumbai", "hyderabad"], ["hyderabad", "bengaluru"], ["hyderabad", "kolkata"], ["mumbai", "bengaluru"], ["delhi", "hyderabad"],
];
/** Signals that travel along existing links, one every 2 s of the 10 s loop. */
const SIGNALS: [string, string][] = [["delhi", "kolkata"], ["hyderabad", "bengaluru"], ["kolkata", "guwahati"], ["mumbai", "delhi"], ["bengaluru", "mumbai"]];
/** Links that draw in, hold and fade (new connections). */
const NEW_LINKS: [string, string][] = [["delhi", "guwahati"], ["bengaluru", "kolkata"]];

const cssVars = (v: Record<string, string | number>) => v as React.CSSProperties;

/** Small walking figure for the climb, feet at 0,0 (it is moved along the hill by .avg-climber). */
function Climber() {
  return (
    <g className="avg-climber">
      <path className="l avg-arm-b" d="M0.6 -11L0.6 -7" />
      <path className="l avg-leg-b" d="M0 -6.5L0 0" />
      <path className="l avg-leg-a" d="M0 -6.5L0 0" />
      <rect className="af thin" x="-2.3" y="-12.6" width="4.8" height="7" rx="2.2" />
      <path className="l avg-arm-a" d="M0.6 -11L0.6 -7" />
      <g className="thin">
        <circle className="sk2" cx="0.8" cy="-15.6" r="2.8" />
        {hairFront(0.8, -15.6, 2.8)}
      </g>
    </g>
  );
}

const ART: Record<GoalArtName, React.ReactNode> = {
  /* Learn together: code types itself on a shared laptop; one person leans in and asks, the other answers */
  learn: (
    <>
      <g className="avg-lean-l">
        <Person x={42} y={46} skin={2} hair="long" />
      </g>
      <g className="avg-lean-r">
        <Person x={158} y={46} skin={4} hair="short" headClass="avg-nod-r" />
      </g>
      <rect className="s" x="24" y="100" width="152" height="8" rx="3" />
      <rect className="p" x="74" y="52" width="52" height="36" rx="4" />
      <path className="a avg-code1" d="M82 62H104" />
      <path className="a avg-code2" d="M82 70H114" />
      <path className="a avg-code3" d="M82 78H98" />
      <path className="p" d="M64 100L71 90H129L136 100Z" />
      <path className="l" d="M80 95H120" />
      {/* forearms resting on the laptop, drawn in front of it; they lean with their person */}
      <g className="avg-lean-l">
        <path className="l" d="M54 80C58 88 63 94 71 96.5" />
        <circle className="sk2 thin" cx="73" cy="96.6" r="2.4" />
      </g>
      <g className="avg-lean-r">
        <path className="l" d="M146 80C142 88 137 94 129 96.5" />
        <circle className="sk4 thin" cx="127" cy="96.6" r="2.4" />
      </g>
      <g className="avg-ask">
        <path className="p" d="M56 12H84A6 6 0 0 1 90 18V28A6 6 0 0 1 84 34H76L70 41V34H56A6 6 0 0 1 50 28V18A6 6 0 0 1 56 12Z" />
        <circle className="dot avg-dot1" cx="61" cy="23" r="1.9" />
        <circle className="dot avg-dot2" cx="70" cy="23" r="1.9" />
        <circle className="dot avg-dot3" cx="79" cy="23" r="1.9" />
      </g>
      <g className="avg-reply">
        <path className="p" d="M116 12H144A6 6 0 0 1 150 18V28A6 6 0 0 1 144 34H130V41L124 34H116A6 6 0 0 1 110 28V18A6 6 0 0 1 116 12Z" />
        <path className="a avg-say1" d="M117 20H143" />
        <path className="a avg-say2" d="M117 27H134" />
      </g>
    </>
  ),
  /* Network: India's outline with builders linked across it; signals travel the links and new links draw in */
  network: (
    <svg x="44" y="6" width="112" height="128" viewBox="0 0 420 470">
      <path className="s" d={INDIA_MAINLAND} />
      {LINKS.map(([a, b]) => <path key={a + b} className="link" d={`M${CITY[a][0]} ${CITY[a][1]}L${CITY[b][0]} ${CITY[b][1]}`} />)}
      {NEW_LINKS.map(([a, b], i) => (
        <path key={a + b} className={`newlink avg-newlink n${i}`} d={`M${CITY[a][0]} ${CITY[a][1]}L${CITY[b][0]} ${CITY[b][1]}`}
          style={{ transformOrigin: `${CITY[a][0] < CITY[b][0] ? 0 : 100}% ${CITY[a][1] < CITY[b][1] ? 0 : 100}%` }} />
      ))}
      {SIGNALS.map(([, b], i) => <circle key={"h" + i} className="halo avg-halo" cx={CITY[b][0]} cy={CITY[b][1]} r="15" style={cssVars({ "--d": `${i * 2 + 1.4}s` })} />)}
      {Object.entries(CITY).map(([k, [x, y]]) => <circle key={k} className="node" cx={x} cy={y} r="15" />)}
      {SIGNALS.map(([, b], i) => <circle key={"c" + i} className="core avg-core" cx={CITY[b][0]} cy={CITY[b][1]} r="7" style={cssVars({ "--d": `${i * 2 + 1.4}s` })} />)}
      {SIGNALS.map(([a, b], i) => (
        <circle key={"s" + i} className="signal avg-signal" cx={CITY[a][0]} cy={CITY[a][1]} r="14"
          style={cssVars({ "--dx": `${CITY[b][0] - CITY[a][0]}px`, "--dy": `${CITY[b][1] - CITY[a][1]}px`, "--d": `${i * 2}s` })} />
      ))}
    </svg>
  ),
  /* Showcase builders: a speaker at the mic gestures while the spotlight breathes; the audience nods and one raises a hand */
  stage: (
    <>
      <path className="beam avg-beam" d="M104 14L70 88H138Z" />
      <Person x={104} y={42} skin={3} hair="bun" shirt="af" />
      <path className="l" d="M115 76L125 81" />
      <path className="l avg-gesture" d="M125 81L130.5 65.5" />
      <circle className="sk3 thin avg-gesture-hand" cx="130.5" cy="65.5" r="2.4" />
      <rect className="s" x="30" y="88" width="140" height="6" rx="2" />
      <rect className="p" x="30" y="94" width="140" height="10" rx="2" />
      <path className="l" d="M84 88V64" />
      <rect className="af" x="79" y="52" width="10" height="14" rx="5" />
      <path className="a avg-wave w1" d="M74 54A8 8 0 0 0 74 64" />
      <path className="a avg-wave w2" d="M68 50A14 14 0 0 0 68 68" />
      <path className="a avg-wave w3" d="M62 46A20 20 0 0 0 62 72" />
      <path className="l avg-raise" d="M148 129L151 111" />
      <circle className="sk1 thin avg-raise-hand" cx="151.2" cy="109.8" r="2" />
      {([[58, 120, 1, "short"], [84, 117, 4, "long"], [116, 117, 2, "short"], [142, 120, 3, "short"]] as [number, number, Skin, Hair][]).map(([x, y, skin, hair], i) => (
        <g key={x}>
          {hair === "long" && hairBack(x, y - 3, 5, hair)}
          <path className="p" d={`M${x - 9} ${y + 13}C${x - 9} ${y + 7} ${x - 5} ${y + 4} ${x} ${y + 4}C${x + 5} ${y + 4} ${x + 9} ${y + 7} ${x + 9} ${y + 13}`} />
          <g className={`thin avg-nod a${i}`}>
            <circle className={`sk${skin}`} cx={x} cy={y - 3} r="5" />
            {hairFront(x, y - 3, 5)}
          </g>
        </g>
      ))}
    </>
  ),
  /* Keep the knowledge: a new guide slides onto the shelf and the leaning one settles; saved sessions play in turn */
  library: (
    <>
      <path className="l" d="M24 70H176M24 120H176M28 70V120M172 70V120" />
      <rect className="p" x="40" y="32" width="14" height="38" rx="2" />
      <rect className="s" x="56" y="40" width="14" height="30" rx="2" />
      <rect className="p" x="72" y="26" width="14" height="44" rx="2" />
      <rect className="af" x="88" y="36" width="12" height="34" rx="2" />
      <rect className="s avg-newbook" x="102" y="38" width="10" height="32" rx="2" />
      <rect className="p avg-leaner" x="114" y="34" width="12" height="36" rx="2" />
      <rect className="s" x="132" y="60" width="36" height="10" rx="2" />
      <rect className="p" x="136" y="50" width="30" height="10" rx="2" />
      {[38, 82, 126].map((x, i) => (
        <g key={x} style={cssVars({ "--d": `${i * 4}s` })}>
          <rect className="p" x={x} y="82" width="36" height="30" rx="4" />
          <rect className="screen avg-screen" x={x + 2} y="84" width="32" height="26" rx="3" />
          <path className="l avg-tri" d={`M${x + 15} 89L${x + 23} 95L${x + 15} 101Z`} />
          <path className="f" d={`M${x + 6} 106H${x + 30}`} />
          <path className="a avg-progress" d={`M${x + 6} 106H${x + 30}`} />
        </g>
      ))}
    </>
  ),
  /* Grow with challenges: a small figure climbs the hill, each flag rises as it is reached, the star shines at the top */
  climb: (
    <>
      <path className="s" d="M14 124C50 122 70 106 94 96C120 85 130 64 150 48C158 42 164 40 170 41C179 43 184 58 186 76V124Z" />
      <path className="f" d="M12 124H188" />
      {[[42.6, 119], [94, 96], [141.6, 55.5]].map(([x, y], i) => (
        <g key={x}>
          <path className="l" d={`M${x} ${y}V${y - 22}`} />
          <path className={`af avg-flag f${i}`} d={`M${x} ${y - 22}L${x + 13} ${y - 17.5}L${x} ${y - 13}Z`} />
          <circle className="p" cx={x} cy={y} r="3.5" />
        </g>
      ))}
      <circle className="glow avg-star-glow" cx="180" cy="21" r="11" />
      <path className="af avg-star" d="M180 6L184.5 15.5L195 16.6L187.2 23.7L189.4 34L180 28.7L170.6 34L172.8 23.7L165 16.6L175.5 15.5Z" />
      <Climber />
    </>
  ),
};

export function GoalArt({ name }: { name: GoalArtName }) {
  return (
    <svg viewBox="0 0 200 140" className={`avg-art avg-${name}`} aria-hidden="true" focusable="false">
      {ART[name]}
    </svg>
  );
}
