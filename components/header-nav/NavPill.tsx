"use client";
import { useCallback, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import "@/app/styles/nav-pill.css";

type Item = { href: string; label: string };

export const isCurrentPath = (path: string, href: string) => path === href || (href !== "/" && path.startsWith(`${href}/`));

/* Desktop menu: a sunken track with a raised key under the current page. The key follows the pointer or focus and comes back on leave. */
export function NavPill({ items, path }: { items: readonly Item[]; path: string }) {
  const bar = useRef<HTMLElement>(null);
  const place = useCallback((el: HTMLElement | null) => {
    const b = bar.current;
    if (!b) return;
    if (!el) { b.style.setProperty("--ind-o", "0"); return; }
    b.style.setProperty("--ind-x", `${el.offsetLeft}px`);
    b.style.setProperty("--ind-w", `${el.offsetWidth}px`);
    b.style.setProperty("--ind-o", "1");
  }, []);
  const home = useCallback(() => place(bar.current?.querySelector<HTMLElement>('[aria-current="page"]') ?? null), [place]);
  useLayoutEffect(() => {
    home();
    const b = bar.current;
    if (!b) return;
    const ro = new ResizeObserver(home);
    ro.observe(b);
    document.fonts?.ready.then(home);
    return () => ro.disconnect();
  }, [path, home]);

  return (
    <nav ref={bar} aria-label="Main" className="np-nav hidden justify-self-center md:flex" onPointerLeave={home}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) home(); }}>
      <span className="np-ind" aria-hidden="true" />
      {items.map((n) => (
        <Link key={n.href} href={n.href} className="np-link" aria-current={isCurrentPath(path, n.href) ? "page" : undefined}
          onPointerEnter={(e) => place(e.currentTarget)} onFocus={(e) => place(e.currentTarget)}>
          {n.label}
        </Link>
      ))}
    </nav>
  );
}
