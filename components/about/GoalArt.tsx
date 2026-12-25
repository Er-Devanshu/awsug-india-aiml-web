import { INDIA_MAINLAND } from "../india-outline";

/**
 * Small line illustrations for the five goals on /about. Decorative (aria-hidden): the goal's heading says it.
 * One style for all five: rounded 2px strokes (same on screen at any size) in --avg-line, one accent (--avg-accent), soft fills (--avg-soft, --avg-paper).
 * Colours come from `.avg-art` in app/styles/about.css, so light is charcoal/orange on cream and dark is white/violet on navy.
 * No text, names or numbers inside the art.
 */
export type GoalArtName = "learn" | "network" | "stage" | "library" | "climb";

/** Head and shoulders of a person, centred on x, head top at y. */
function Person({ x, y, className = "p" }: { x: number; y: number; className?: string }) {
  return (
    <g className={className}>
      <path d={`M${x - 16} ${y + 46}C${x - 16} ${y + 30} ${x - 8} ${y + 23} ${x} ${y + 23}C${x + 8} ${y + 23} ${x + 16} ${y + 30} ${x + 16} ${y + 46}`} />
      <circle cx={x} cy={y + 9} r="9" />
    </g>
  );
}

/** A spot on the India outline, in the outline's own 420 x 470 space (same projection as IndiaMap). */
const CITY: Record<string, [number, number]> = {
  delhi: [138, 136], mumbai: [80, 271], bengaluru: [143, 357], kolkata: [288, 221], hyderabad: [155, 295], guwahati: [332, 171],
};
const LINKS: [string, string][] = [
  ["delhi", "mumbai"], ["delhi", "kolkata"], ["kolkata", "guwahati"], ["mumbai", "hyderabad"], ["hyderabad", "bengaluru"], ["hyderabad", "kolkata"], ["mumbai", "bengaluru"], ["delhi", "hyderabad"],
];

const ART: Record<GoalArtName, React.ReactNode> = {
  /* Learn together: two people at a table, sharing a laptop, a chat bubble between them */
  learn: (
    <>
      <Person x={42} y={46} />
      <Person x={158} y={46} />
      <rect className="s" x="24" y="100" width="152" height="8" rx="3" />
      <rect className="p" x="74" y="52" width="52" height="36" rx="4" />
      <path className="a" d="M82 62H104M82 70H114M82 78H98" />
      <path className="p" d="M64 100L71 90H129L136 100Z" />
      <path className="l" d="M80 95H120" />
      <path className="p" d="M56 12H84A6 6 0 0 1 90 18V28A6 6 0 0 1 84 34H76L70 41V34H56A6 6 0 0 1 50 28V18A6 6 0 0 1 56 12Z" />
      <path className="a" d="M61 23H61.01M70 23H70.01M79 23H79.01" />
    </>
  ),
  /* Network: India's outline with builders linked across it */
  network: (
    <svg x="44" y="6" width="112" height="128" viewBox="0 0 420 470">
      <path className="s" d={INDIA_MAINLAND} />
      {LINKS.map(([a, b]) => <path key={a + b} className="link" d={`M${CITY[a][0]} ${CITY[a][1]}L${CITY[b][0]} ${CITY[b][1]}`} />)}
      {Object.entries(CITY).map(([k, [x, y]]) => <circle key={k} className="node" cx={x} cy={y} r="15" />)}
    </svg>
  ),
  /* Showcase builders: a speaker with a mic on a small stage, a few people watching from the front */
  stage: (
    <>
      <path className="beam" d="M104 14L70 88H138Z" />
      <Person x={104} y={42} />
      <path className="l" d="M117 74L128 62" />
      <rect className="s" x="30" y="88" width="140" height="6" rx="2" />
      <rect className="p" x="30" y="94" width="140" height="10" rx="2" />
      <path className="l" d="M84 88V64" />
      <rect className="af" x="79" y="52" width="10" height="14" rx="5" />
      <path className="a" d="M72 53A10 10 0 0 0 72 65M65 49A16 16 0 0 0 65 69" />
      <g className="p">
        {[[58, 120], [84, 117], [116, 117], [142, 120]].map(([x, y]) => (
          <g key={x}>
            <path d={`M${x - 9} ${y + 13}C${x - 9} ${y + 7} ${x - 5} ${y + 4} ${x} ${y + 4}C${x + 5} ${y + 4} ${x + 9} ${y + 7} ${x + 9} ${y + 13}`} />
            <circle cx={x} cy={y - 3} r="5" />
          </g>
        ))}
      </g>
    </>
  ),
  /* Keep the knowledge: a shelf of guides on top and saved sessions below */
  library: (
    <>
      <path className="l" d="M24 70H176M24 120H176M28 70V120M172 70V120" />
      <rect className="p" x="40" y="32" width="14" height="38" rx="2" />
      <rect className="s" x="56" y="40" width="14" height="30" rx="2" />
      <rect className="p" x="72" y="26" width="14" height="44" rx="2" />
      <rect className="af" x="88" y="36" width="12" height="34" rx="2" />
      <path className="p" d="M103 70L113 36L125 40L115 72Z" />
      <rect className="s" x="132" y="60" width="36" height="10" rx="2" />
      <rect className="p" x="136" y="50" width="30" height="10" rx="2" />
      {[38, 82, 126].map((x) => (
        <g key={x}>
          <rect className="p" x={x} y="82" width="36" height="30" rx="4" />
          <path className="l" d={`M${x + 15} 91L${x + 23} 97L${x + 15} 103Z`} />
        </g>
      ))}
    </>
  ),
  /* Grow with challenges: a hill with flags on the way up and a star at the top */
  climb: (
    <>
      <path className="s" d="M14 124C50 122 70 106 94 96C120 85 130 64 150 48C158 42 164 40 170 41C179 43 184 58 186 76V124Z" />
      <path className="f" d="M12 124H188" />
      {[[42.6, 119], [94, 96], [141.6, 55.5]].map(([x, y]) => (
        <g key={x}>
          <path className="l" d={`M${x} ${y}V${y - 22}`} />
          <path className="af" d={`M${x} ${y - 22}L${x + 13} ${y - 17.5}L${x} ${y - 13}Z`} />
          <circle className="p" cx={x} cy={y} r="3.5" />
        </g>
      ))}
      <path className="af" d="M169 12L173.5 21.5L184 22.6L176.2 29.7L178.4 40L169 34.7L159.6 40L161.8 29.7L154 22.6L164.5 21.5Z" />
    </>
  ),
};

export function GoalArt({ name }: { name: GoalArtName }) {
  return (
    <svg viewBox="0 0 200 140" className="avg-art" aria-hidden="true" focusable="false">
      {ART[name]}
    </svg>
  );
}
