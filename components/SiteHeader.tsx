"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { site } from "@/lib/site";
import { Icon } from "./Icon";
import { AnimatedLogo } from "./AnimatedLogo";
import { ThemeLamp } from "./ThemeLamp";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const on = () => { setScrolled(window.scrollY > 24); };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // Escape closes the mobile menu and puts the focus back on its button
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); menuButton.current?.focus(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className={`site-header fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${scrolled || open ? "border-sand bg-cream/90 backdrop-blur-md" : "border-transparent bg-cream"}`}>
      <div className={`wrap grid grid-cols-[1fr_auto] items-center gap-4 transition-[height] lg:gap-7 duration-200 md:grid-cols-[1fr_auto_1fr] ${scrolled ? "h-16" : "h-[76px]"}`}>
        <Link href="/" onClick={() => setOpen(false)} className="flex shrink-0 items-center gap-3 justify-self-start" aria-label={`${site.name}, home`}>
          <AnimatedLogo mark className="logo-bold h-[52px] w-[46px]" />
          <i className="h-8 w-px bg-sand" aria-hidden="true" />
          <span className="whitespace-nowrap leading-tight">
            <b className="block text-[15px] font-bold text-ink">AWS User Group</b>
            <span className="block text-[13px] font-semibold text-orange-700 [[data-theme=dark]_&]:text-orange-600">India · AI/ML</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden gap-1 justify-self-center md:flex">
          {site.nav.map((n) => (
            <Link key={n.href} href={n.href} className="nav-link">{n.label}</Link>
          ))}
        </nav>
        <div className="flex h-full items-center justify-self-end gap-3">
          <ThemeLamp />
          {site.login.href && <Link href={site.login.href} className="login-btn login-bar">{site.login.label}</Link>}
          <button ref={menuButton} type="button" className="inline-flex size-11 items-center justify-center rounded-[10px] border border-sand text-ink md:hidden"
            aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            <Icon name={open ? "close" : "menu"} className="size-[22px]" />
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-sand bg-cream px-4 pb-5 pt-2 md:hidden">
          {site.nav.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-3.5 text-[17px] font-medium text-ink">{n.label}</Link>
          ))}
          {site.login.href && <Link href={site.login.href} onClick={() => setOpen(false)} className="login-btn mt-3 w-full">{site.login.label}</Link>}
        </nav>
      )}
    </header>
  );
}
