"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { Icon } from "./Icon";
import { AnimatedLogo } from "./AnimatedLogo";
import { ThemeLamp } from "./ThemeLamp";
import { NavPill, isCurrentPath } from "./header-nav/NavPill";

type NavItem = { label: string; href: string };

/** `nav` is the menu after page switches (app/layout.tsx); `takePart` the new pages that are switched on, and
    `previewTakePart` every new page as a preview link (only set on a local preview machine, used on /preview/*);
    `login` is false while member sign-in is off. */
export function SiteHeader({ nav = site.nav, login = false, takePart = [], previewTakePart = null }:
  { nav?: readonly NavItem[]; login?: boolean; takePart?: readonly NavItem[]; previewTakePart?: readonly NavItem[] | null }) {
  const path = usePathname();
  const more = previewTakePart && path.startsWith("/preview/") ? previewTakePart : takePart;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  // Signed in? A Supabase session cookie is enough to swap "Log in" for "Your dashboard"; the pages themselves check properly.
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { if (login) setSignedIn(/(?:^|;\s*)sb-[^=]+-auth-token/.test(document.cookie)); }, [login, path]);
  const account = signedIn ? { label: "Your dashboard", href: "/dashboard" } : site.login;
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const on = () => { setScrolled(window.scrollY > 24); };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // The mobile menu closes on Escape (focus goes back to its button), on a tap outside, and when the focus leaves the header
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); menuButton.current?.focus(); } };
    const onLeave = (e: Event) => { if (!header.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onLeave);
    document.addEventListener("focusin", onLeave);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onLeave);
      document.removeEventListener("focusin", onLeave);
    };
  }, [open]);

  return (
    <header ref={header} className={`site-header fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${scrolled || open ? "border-sand bg-cream/90 backdrop-blur-md" : "border-transparent bg-cream"}`}>
      <div className={`wrap grid grid-cols-[1fr_auto] items-center gap-4 transition-[height] lg:gap-7 duration-200 md:grid-cols-[1fr_auto_1fr] ${scrolled ? "h-16" : "h-[76px]"}`}>
        <Link href="/" onClick={() => setOpen(false)} className="flex shrink-0 items-center gap-3 justify-self-start" aria-label={`${site.name}, home`}>
          <AnimatedLogo className="logo-bold h-[52px] w-[46px]" />
          <i className="h-8 w-px bg-sand" aria-hidden="true" />
          <span className="whitespace-nowrap leading-tight">
            <b className="block text-[min(.9375rem,4.6vw)] font-bold text-ink">AWS User Group</b>
            <span className="block text-[min(.8125rem,4vw)] font-semibold text-orange-700 [[data-theme=dark]_&]:text-orange-600">India · AI/ML</span>
          </span>
        </Link>

        <NavPill items={nav} path={path} takePart={more} />
        <div className="flex h-full items-center justify-self-end gap-3">
          <ThemeLamp />
          {login && <Link href={account.href} className="login-btn login-bar">{account.label}</Link>}
          <button ref={menuButton} type="button" className="inline-flex size-11 items-center justify-center rounded-[10px] border border-sand text-ink md:hidden"
            aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
            <Icon name={open ? "close" : "menu"} className="size-[22px]" />
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Main" className="border-t border-sand bg-cream px-4 pb-5 pt-2 md:hidden">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={isCurrentPath(path, n.href) ? "page" : undefined} className="np-sheet-link block rounded-lg px-3 py-3.5 text-[1.0625rem] font-medium text-ink">{n.label}</Link>
          ))}
          {more.map((n) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={isCurrentPath(path, n.href) ? "page" : undefined} className="np-sheet-link block rounded-lg px-3 py-3.5 text-[1.0625rem] font-medium text-ink">{n.label}</Link>
          ))}
          {login && <Link href={account.href} onClick={() => setOpen(false)} className="login-btn mt-3 w-full">{account.label}</Link>}
        </nav>
      )}
    </header>
  );
}
