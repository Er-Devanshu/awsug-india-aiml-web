import type { DayStep } from "@/lib/hackathons";

/**
 * One drawing per part of a hackathon day, in one frame; only the current part shows. Forming a team: people
 * gathering at a table under an idea board. Build: a laptop writing code beside a time bar running down. Show: a
 * screen with a chart and a row of watchers. Results: projects listed, one marked. Each part moves a little when it
 * appears; nothing turns, and under reduced motion it is all still (app/styles/hackathons.css, .hk-art). Decorative.
 */
export function DayDrawing({ step }: { step: DayStep }) {
  const on = (s: DayStep) => (s === step ? "hk-scene is-on" : "hk-scene");
  return (
    <svg className="hk-art" viewBox="0 0 520 340" aria-hidden="true" focusable="false">
      <rect className="hk-art-bg" x="6" y="6" width="508" height="328" rx="26" />

      <g className={on("team")}>
        <rect className="hk-fill hk-ink" x="150" y="40" width="220" height="96" rx="12" />
        <rect className="hk-note" x="170" y="58" width="52" height="40" rx="6" />
        <rect className="hk-note hk-note--hot" x="234" y="58" width="52" height="40" rx="6" />
        <rect className="hk-note" x="298" y="58" width="52" height="40" rx="6" />
        <path className="hk-soft" d="M180 116h160" />
        <ellipse className="hk-fill hk-ink" cx="260" cy="262" rx="150" ry="34" />
        <g className="hk-walk hk-walk--l"><circle className="hk-fill hk-ink" cx="120" cy="196" r="20" /><path className="hk-fill hk-ink" d="M84 252c4-24 18-34 36-34s32 10 36 34" /></g>
        <g className="hk-walk"><circle className="hk-accent-fill hk-ink" cx="260" cy="182" r="20" /><path className="hk-fill hk-ink" d="M224 236c4-24 18-34 36-34s32 10 36 34" /></g>
        <g className="hk-walk hk-walk--r"><circle className="hk-fill hk-ink" cx="400" cy="196" r="20" /><path className="hk-fill hk-ink" d="M364 252c4-24 18-34 36-34s32 10 36 34" /></g>
      </g>

      <g className={on("build")}>
        <rect className="hk-fill hk-ink" x="96" y="70" width="230" height="150" rx="12" />
        <path className="hk-fill hk-ink" d="M70 236h282l-18 26H88z" />
        <path className="hk-code hk-code-1" d="M122 104h90" />
        <path className="hk-code hk-code-2" d="M140 130h120" />
        <path className="hk-code hk-code-3 hk-code--hot" d="M140 156h70" />
        <path className="hk-code hk-code-4" d="M122 182h104" />
        <rect className="hk-fill hk-ink" x="370" y="88" width="88" height="150" rx="14" />
        <rect className="hk-timer-well" x="390" y="110" width="48" height="108" rx="8" />
        <rect className="hk-timer" x="390" y="110" width="48" height="108" rx="8" />
        <path className="hk-ink" d="M400 260h28M414 238v22" />
      </g>

      <g className={on("show")}>
        <rect className="hk-fill hk-ink" x="120" y="40" width="280" height="170" rx="12" />
        <path className="hk-ink" d="M260 210v30M220 240h80" />
        <rect className="hk-bar" x="160" y="130" width="34" height="56" rx="4" style={{ ["--i" as string]: 0 }} />
        <rect className="hk-bar" x="214" y="104" width="34" height="82" rx="4" style={{ ["--i" as string]: 1 }} />
        <rect className="hk-bar hk-bar--hot" x="268" y="72" width="34" height="114" rx="4" style={{ ["--i" as string]: 2 }} />
        <rect className="hk-bar" x="322" y="118" width="34" height="68" rx="4" style={{ ["--i" as string]: 3 }} />
        <g><circle className="hk-accent-fill hk-ink" cx="440" cy="150" r="18" /><path className="hk-fill hk-ink" d="M410 214c3-26 14-40 30-40s27 14 30 40" /></g>
        {[90, 160, 230, 300, 370].map((x) => (
          <path key={x} className="hk-fill hk-ink" d={`M${x - 26} 320c0-22 12-34 26-34s26 12 26 34`} />
        ))}
      </g>

      <g className={on("results")}>
        <rect className="hk-fill hk-ink" x="110" y="36" width="300" height="272" rx="16" />
        {[0, 1, 2].map((r) => (
          <g key={r} className="hk-row" style={{ ["--i" as string]: r }}>
            <rect className={r === 0 ? "hk-row-box hk-row-box--hot" : "hk-row-box"} x="132" y={60 + r * 80} width="256" height="62" rx="10" />
            <circle className={r === 0 ? "hk-accent-fill" : "hk-dot"} cx="162" cy={91 + r * 80} r="14" />
            <path className="hk-soft" d={`M190 ${83 + r * 80}h120M190 ${101 + r * 80}h80`} />
            {r === 0 && <path className="hk-tick" d="M342 91l9 9 18-20" />}
          </g>
        ))}
      </g>
    </svg>
  );
}
