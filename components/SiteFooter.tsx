"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { AnimatedLogo } from "./AnimatedLogo";
import { SocialButtons } from "./SocialButtons";
import { NewTab } from "@/components/NewTab";

/** Compact footer, one row: logo; centred copyright, network and "developed and maintained by our team" line; Code of Conduct and social icons (icons left out on /contact, which shows them big). */
export function SiteFooter() {
  const onContact = usePathname() === "/contact";
  return (
    <footer className="ft">
      <div className="wrap">
        <div className="ft-row">
          <Link href="/" className="ft-logo" aria-label={`${site.name}, home`}>
            <AnimatedLogo className="logo-bold logo-on-dark h-[40px] w-[36px]" />
            <span><b>AWS User Group</b> <span>India · AI/ML</span></span>
          </Link>
          <p className="ft-line" suppressHydrationWarning>
            © {new Date().getFullYear()} AWS User Group India AI/ML · Part of the{" "}
            <a href={site.network.url} target="_blank" rel="noopener">{site.network.name}<NewTab /></a>
            <span>Developed and maintained by our team.</span>
          </p>
          <div className="ft-end">
            <Link href="/code-of-conduct" className="ft-coc">Code of Conduct</Link>
            {!onContact && <SocialButtons iconOnly tone="dark" className="ft-soc" />}
          </div>
        </div>
      </div>
    </footer>
  );
}
