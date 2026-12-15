import { site } from "@/lib/site";
import { BrandIcon } from "./BrandIcon";
import { Icon } from "./Icon";
import { NewTab } from "@/components/NewTab";

const ORDER = ["Meetup", "Instagram", "LinkedIn"];

/**
 * Meetup, Instagram and LinkedIn buttons that fill with each network's own colour on hover. `iconOnly` gives round
 * icon buttons (footer; the name stays as the accessible label). With `email`, a fourth Email button: a mailto link
 * once site.contactEmail is set, a "soon" pill until then.
 */
export function SocialButtons({ email = false, iconOnly = false, tone = "light", className = "" }: { email?: boolean; iconOnly?: boolean; tone?: "light" | "dark"; className?: string }) {
  const socials = [...site.socials].sort((a, b) => ORDER.indexOf(a.label) - ORDER.indexOf(b.label));
  return (
    <ul className={`soc-list soc-${tone}${iconOnly ? " soc-icons" : ""} ${className}`} aria-label="Find us on">
      {socials.map((s) => (
        <li key={s.label}>
          <a className={`soc soc-${s.icon}`} href={s.href} target="_blank" rel="noopener" aria-label={iconOnly ? `${s.label} (opens in a new tab)` : undefined}>
            <BrandIcon name={s.icon} className="soc-ic" />{!iconOnly && s.label}
          <NewTab /></a>
        </li>
      ))}
      {email && (
        <li>
          {site.contactEmail ? (
            <a className="soc soc-mail" href={`mailto:${site.contactEmail}`}><Icon name="mail" className="soc-ic" />Email</a>
          ) : (
            <span className="soc soc-mail is-soon"><Icon name="mail" className="soc-ic" />Email<small><span className="sr-only">(coming </span>soon<span className="sr-only">)</span></small></span>
          )}
        </li>
      )}
    </ul>
  );
}
