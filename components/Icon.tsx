const paths: Record<string, React.ReactNode> = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  mail: (<><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="M3.5 7l8.5 6 8.5-6" /></>),
  game: (<><path d="M7.5 8h9a4.5 4.5 0 0 1 4.4 5.5l-.7 3a2.6 2.6 0 0 1-4.5 1.1L14.2 16H9.8l-1.5 1.6a2.6 2.6 0 0 1-4.5-1.1l-.7-3A4.5 4.5 0 0 1 7.5 8z" /><path d="M8 11v3M6.5 12.5h3" /><circle cx="15.5" cy="11.5" r=".6" fill="currentColor" /><circle cx="17" cy="13.3" r=".6" fill="currentColor" /></>),
  bulb: (<><path d="M9 17.5h6M10 20.5h4" /><path d="M12 3.5a5.5 5.5 0 0 0-3.4 9.8c.6.5.9 1.2.9 2v.7h5v-.7c0-.8.3-1.5.9-2A5.5 5.5 0 0 0 12 3.5z" /></>),
  calendar: (<><rect x="3" y="4.5" width="18" height="16" rx="3" /><path d="M3 9.5h18M8 2.5v4M16 2.5v4" /></>),
  users: (<><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5" /><circle cx="17" cy="9" r="2.6" /><path d="M16.5 14.6c2.6.1 4.4 1.7 5 4.4" /></>),
  heart: <path d="M12 21s-8-4.6-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.4-8 11-8 11z" />,
  pin: (<><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>),
  star: <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8 6.6 19.7l1.1-6.1-4.5-4.2 6.1-.8z" />,
  ticket: <path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2.5a1.5 1.5 0 0 0 0 3V16a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2.5a1.5 1.5 0 0 0 0-3zM14 6v12" />,
  mic: (<><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7" /></>),
  spark: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" />,
  target: (<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r=".8" fill="currentColor" /></>),
  linkedin: (<><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M7.5 10.5v6M7.5 7.5v.01M11.5 16.5v-6M11.5 13.2c0-1.6 1.1-2.7 2.5-2.7s2.5 1 2.5 2.7v3.3" /></>),
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  flag: (<><path d="M3 20l6-10 4 6 2.5-3.5L21 20z" /><path d="M13 16V4l5 2-5 2" /></>),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  brain: (<><path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3.2 3.2 0 0 0 7.5 18 2.5 2.5 0 0 0 12 19.5V5.5A2.5 2.5 0 0 0 9 4.5z" /><path d="M15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5.2 3.2 3.2 0 0 1-3.5 5.3A2.5 2.5 0 0 1 12 19.5" /><path d="M8.5 9.5h1.5M14 12h1.5" /></>),
  code: <path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15" />,
  chart: (<><path d="M4 4v16h16" /><path d="M8 15l3.5-4 3 2.5L19.5 8" /></>),
  cloud: (<><path d="M7 18.5h10.5a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.6 9.1 4.7 4.7 0 0 0 7 18.5z" /><path d="M10 14.5l2-2 2 2" /></>),
  bot: (<><rect x="4.5" y="8" width="15" height="11" rx="3" /><path d="M12 4.5V8M9 13v.5M15 13v.5M9.5 16.5h5" /><circle cx="12" cy="3.8" r=".8" /></>),
  shield: (<><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6z" /><path d="M8.8 12l2.2 2.2 4.2-4.4" /></>),
  handshake: (<><path d="M3 11l4-4 3 1.5L13 7l5 1 3 3" /><path d="M7 7l-1 9 3 2.5M13 9.5l-3.5 3a1.5 1.5 0 0 0 2 2.2l3-2.5 3.5 3.3a1.4 1.4 0 0 1-2 2l-1-1M16.5 17.5l-1 1a1.4 1.4 0 0 1-2-2" /></>),
  globe: (<><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.4 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.4-3.5-8.5S9.5 6 12 3.5z" /></>),
  book: (<><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5z" /><path d="M12 6.5v13" /></>),
  layers: (<><path d="M12 3 2.5 8 12 13l9.5-5z" /><path d="M2.5 12.5 12 17.5l9.5-5M2.5 16.5 12 21.5l9.5-5" /></>),
  laptop: (<><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M2 19.5h20" /></>),
  search: (<><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.4-4.4" /></>),
  plus: <path d="M12 5v14M5 12h14" />,
  clock: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>),
  filter: <path d="M4 5h16l-6.2 7.4V19l-3.6-1.8v-4.8z" />,
  reset: (<><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" /><path d="M4.5 4.5v3.5H8" /></>),
  close: <path d="M6 6l12 12M18 6L6 18" />,
};

/** Extra parts drawn only for animated icons (`anim`), e.g. the arrow that hits the target. */
const extras: Record<string, React.ReactNode> = {
  target: <path className="ic-arrow" d="M20.5 3.5 13 11M20.5 3.5h-3.2M20.5 3.5v3.2" />,
  book: <path className="ic-page" d="M12 6.5C14 5 17 4.5 20.5 5v13c-3.5-.5-6.5 0-8.5 1.5z" />,
  mic: <path className="ic-wave" d="M2.5 8.5v5M21.5 8.5v5" />,
};

/**
 * Line icon. `anim` adds a slow looping micro-animation suited to the icon (styles: `.ic-anim` in globals.css);
 * it stays still under reduced motion.
 */
export function Icon({ name, className = "size-5", anim = false }: { name: string; className?: string; anim?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={anim ? `${className} ic-anim ic-${name}` : className} aria-hidden="true">
      {paths[name]}
      {anim && extras[name]}
    </svg>
  );
}
