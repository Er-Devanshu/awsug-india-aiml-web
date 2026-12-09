"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { Icon } from "./Icon";
import { AnimatedLogo } from "./AnimatedLogo";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // On the home page the hero already has the "Join on Meetup" button, so the header one waits until the hero is scrolled past.
  const [pastHero, setPastHero] = useState(false);
  const home = usePathname() === "/";
  useEffect(() => {
    const on = () => { setScrolled(window.scrollY > 24); setPastHero(window.scrollY > 520); };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  return (
    <header className={`site-header fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${scrolled || open ? "border-sand bg-cream/90 backdrop-blur-md" : "border-transparent bg-cream"}`}>
      <div className={`wrap grid grid-cols-[1fr_auto] items-center gap-7 transition-[height] duration-200 md:grid-cols-[1fr_auto_1fr] ${scrolled ? "h-16" : "h-[76px]"}`}>
        <Link href="/" className="flex shrink-0 items-center gap-3 justify-self-start" aria-label={`${site.name}, home`}>
          <AnimatedLogo mark className="logo-bold h-12 w-11" />
          <i className="h-8 w-px bg-sand" aria-hidden="true" />
          <span className="leading-tight">
            <b className="block text-[15px] font-bold text-ink">AWS User Group</b>
            <span className="block text-[13px] font-semibold text-orange-600">India · AI/ML</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden gap-1 justify-self-center md:flex">
          {site.nav.map((n) => (
            <Link key={n.href} href={n.href} className="nav-link">{n.label}</Link>
          ))}
        </nav>
        <div className={`hidden justify-self-end md:block transition-opacity duration-200 ${home && !pastHero ? "pointer-events-none invisible opacity-0" : "opacity-100"}`} aria-hidden={home && !pastHero ? true : undefined}>
          <a href={site.meetupUrl} target="_blank" rel="noopener" className="btn btn-primary">
            Join on Meetup <Icon name="arrow" className="arrow size-[18px]" />
          </a>
        </div>

        <button type="button" className="justify-self-end inline-flex size-11 items-center justify-center rounded-[10px] border border-sand text-ink md:hidden"
          aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          <Icon name={open ? "close" : "menu"} className="size-[22px]" />
        </button>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-sand bg-cream px-4 pb-5 pt-2 md:hidden">
          {site.nav.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3.5 text-[17px] font-medium text-ink">{n.label}</Link>
          ))}
          <a href={site.meetupUrl} target="_blank" rel="noopener" className="btn btn-primary mt-3 w-full justify-center">Join on Meetup</a>
        </nav>
      )}
    </header>
  );
}
