"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { AnimatedLogo } from "./AnimatedLogo";
import { BrandIcon } from "./BrandIcon";
import { NewTab } from "@/components/NewTab";
import { Icon } from "./Icon";

const FOLLOW = ["Meetup", "Instagram", "LinkedIn"];

/** Compact footer. Top row: logo and the Global AWS Community link | Code of Conduct and "Follow us" with Meetup,
 *  Instagram and LinkedIn in a row (left out on /contact, which shows them big). Then one slim credit line.
 *  The Code of Conduct and Privacy links follow their page switches (coc and privacy come from app/layout.tsx). */
export function SiteFooter({ coc = true, privacy = false }: { coc?: boolean; privacy?: boolean }) {
  const path = usePathname();
  const onContact = path === "/contact";
  const socials = [...site.socials].sort((a, b) => FOLLOW.indexOf(a.label) - FOLLOW.indexOf(b.label));
  return (
    <footer className="ft">
      <div className="wrap">
        <div className="ft-top">
          <div className="ft-brand">
            <Link href="/" className="ft-logo" aria-label={`${site.name}, home`}>
              <AnimatedLogo className="logo-bold logo-on-dark h-[36px] w-[32px]" />
              <span><b>AWS User Group</b> <span>India · AI/ML</span></span>
            </Link>
            <p className="ft-tagline">{site.tagline}</p>
            <a className="ft-aws" href={site.awsCommunity.url} target="_blank" rel="noopener noreferrer">
              <Icon name="globe" className="ft-aws-ic" />
              <span>{site.awsCommunity.name}</span>
              <Icon name="arrow" className="ft-aws-go" />
              <NewTab />
            </a>
          </div>
          <div className="ft-end">
            {(coc || privacy) && (
              <div className="ft-legal">
                {coc && <Link href="/code-of-conduct" className="ft-coc" aria-current={path === "/code-of-conduct" ? "page" : undefined}>Code of Conduct</Link>}
                {privacy && <Link href="/privacy" className="ft-coc" aria-current={path === "/privacy" ? "page" : undefined}>Privacy</Link>}
              </div>
            )}
            {!onContact && (
              <div className="ft-follow">
                <h2 id="ft-follow-h" className="ft-follow-h">Follow us</h2>
                <ul className="ft-soc" aria-labelledby="ft-follow-h">
                  {socials.map((s) => (
                    <li key={s.label}>
                      <a className={`ft-soc-a ft-soc-${s.icon}`} href={s.href} target="_blank" rel="noopener noreferrer">
                        <span className="ft-soc-ic"><BrandIcon name={s.icon} className="size-[15px]" /></span>
                        <span className="ft-soc-name">{s.label}</span><NewTab />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
        <p className="ft-base" suppressHydrationWarning>
          © {new Date().getFullYear()} · Developed and maintained by the <span className="ft-nb">AWS User Group India AI/ML</span> team
        </p>
      </div>
    </footer>
  );
}
