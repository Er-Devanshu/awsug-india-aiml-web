import { Icon } from "@/components/Icon";

/**
 * A hexagon emblem for one kind of session on /events ("What to expect"): the same bevelled hexagon as the focus-area
 * HexBadge of the redesigned site, with a UI icon (mic, laptop, users) on its paper plate instead of a focus glyph.
 * Theme colours only: saffron by day, violet at night. Decorative; the kind's name is the heading beside it.
 */
export function FormatEmblem({ icon, className }: { icon: string; className?: string }) {
  return (
    <span className={`evk-emblem ${className ?? ""}`} aria-hidden="true">
      <svg viewBox="0 0 120 132" focusable="false">
        <path fill="currentColor" d="M60 4 114 35v62L60 128 6 97V35z" />
        <path fill="#fff" opacity=".22" d="M60 4 114 35 60 66 6 35z" />
        <path fill="#000" opacity=".16" d="M114 35v62L60 128V66z" />
        <path fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="1.5" d="M60 9 109 38v56L60 123 11 94V38z" />
        <path style={{ fill: "var(--surface)" }} d="M60 22 99 44.5v43L60 110 21 87.5v-43z" />
        <path fill="none" stroke="currentColor" strokeWidth="2" opacity=".45" d="M60 27 95 47.3v37.4L60 105 25 84.7V47.3z" />
      </svg>
      <Icon name={icon} className="evk-emblem-ic" />
    </span>
  );
}
