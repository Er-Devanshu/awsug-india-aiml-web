/* Line glyphs for the services list (ported from the retired v2 redesign)
   without its looping animation: always still here. Drawn like components/Icon.tsx (24×24, 1.8 stroke, round caps,
   currentColor). Original drawings of generic ideas, not AWS service icons or logos. */
const paths = {
  data: (
    <>
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
      <path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13" />
      <path d="M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8" />
    </>
  ),
  model: (
    <>
      <path d="M5 6.5l7 5.5M5 6.5l7-2.5M5 17.5l7-5.5M5 17.5l7 2.5M12 4l7 8M12 12h7M12 20l7-8" opacity=".55" />
      <circle cx="5" cy="6.5" r="1.9" />
      <circle cx="5" cy="17.5" r="1.9" />
      <circle cx="12" cy="4" r="1.7" />
      <circle cx="12" cy="12" r="1.9" />
      <circle cx="12" cy="20" r="1.7" />
      <circle cx="19" cy="12" r="2.2" />
    </>
  ),
  spark: (
    <>
      <path d="M10 3.5c.6 4.2 2.3 5.9 6.5 6.5-4.2.6-5.9 2.3-6.5 6.5-.6-4.2-2.3-5.9-6.5-6.5 4.2-.6 5.9-2.3 6.5-6.5z" />
      <path d="M18 14.5c.3 1.9 1.1 2.7 3 3-1.9.3-2.7 1.1-3 3-.3-1.9-1.1-2.7-3-3 1.9-.3 2.7-1.1 3-3z" />
    </>
  ),
  agent: (
    <>
      <rect x="4" y="7.5" width="16" height="12" rx="4" />
      <path d="M12 7.5V4.5M9.5 3.5h5" />
      <path d="M9 13v1.2M15 13v1.2" />
      <path d="M2 12.5v3M22 12.5v3" />
    </>
  ),
  guardrail: (
    <>
      <path d="M12 2.8l7.5 3v5.6c0 4.8-3.2 8.3-7.5 9.8-4.3-1.5-7.5-5-7.5-9.8V5.8z" />
      <path pathLength={1} d="M8.5 12.2l2.4 2.4 4.7-4.9" />
    </>
  ),
  pipeline: (
    <>
      <rect x="2.5" y="9" width="5" height="6" rx="1.6" />
      <rect x="9.5" y="9" width="5" height="6" rx="1.6" />
      <rect x="16.5" y="9" width="5" height="6" rx="1.6" />
      <path d="M7.5 12h2M14.5 12h2M5 9V6.5h14V9M19 15v2.5H5V15" />
    </>
  ),
  vector: (
    <>
      <path d="M4 20L4 4M4 20h16" opacity=".55" />
      <path d="M4 20l13-10M4 20l6-13M4 20l15-3" />
      <circle cx="17" cy="10" r="1.6" />
      <circle cx="10" cy="7" r="1.6" />
      <circle cx="19" cy="17" r="1.6" />
    </>
  ),
  prompt: (
    <>
      <path d="M4.5 4.5h15a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H11l-4.5 3.5V17.5h-2a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2z" />
      <path d="M7.5 9l2.5 2-2.5 2" />
      <path d="M12 13h4" />
    </>
  ),
  evaluate: (
    <>
      <path d="M3.5 17a8.5 8.5 0 1 1 17 0" />
      <path d="M12 8.5v1.5M6 11l1 1M18 11l-1 1" opacity=".55" />
      <path pathLength={1} d="M12 17l3.6-5" />
      <circle cx="12" cy="17" r="1.4" />
    </>
  ),
  compute: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2.5" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
      <path d="M9.5 6V3M14.5 6V3M9.5 21v-3M14.5 21v-3M6 9.5H3M6 14.5H3M21 9.5h-3M21 14.5h-3" />
    </>
  ),
  cloud: (
    <>
      <path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.6 4.5 4.5 0 0 0 7 18.5z" />
      <path d="M9.5 15h5" />
    </>
  ),
} as const;

export type GlyphName = keyof typeof paths;

export function Glyph({ name, className = "size-5" }: { name: GlyphName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"
      className={className} aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  );
}
