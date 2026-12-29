"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import "@/app/styles/nav-pill.css";

type Item = { href: string; label: string };

export const isCurrentPath = (path: string, href: string) => path === href || (href !== "/" && path.startsWith(`${href}/`));

/* Desktop menu: a sunken track with a raised key under the current page. The key follows the pointer or focus and comes back on leave. */
export function NavPill({ items, path, takePart = [] }: { items: readonly Item[]; path: string; takePart?: readonly Item[] }) {
  const bar = useRef<HTMLElement>(null);
  const place = useCallback((el: HTMLElement | null) => {
    const b = bar.current;
    if (!b) return;
    if (!el) { b.style.setProperty("--ind-o", "0"); return; }
    // Measured against the bar, so a button inside the Take part wrapper lines up too.
    const x = el.getBoundingClientRect().left - b.getBoundingClientRect().left - b.clientLeft;
    b.style.setProperty("--ind-x", `${x}px`);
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
      {takePart.length === 1 && (
        <Link href={takePart[0].href} className="np-link" aria-current={isCurrentPath(path, takePart[0].href) ? "page" : undefined}
          onPointerEnter={(e) => place(e.currentTarget)} onFocus={(e) => place(e.currentTarget)}>
          {takePart[0].label}
        </Link>
      )}
      {takePart.length > 1 && <TakePart items={takePart} path={path} place={place} />}
    </nav>
  );
}

/* "Take part": a small menu with only the new pages that are switched on (lib/public-pages.ts). Opens on click,
   closes on Escape (focus back on the button), on a click outside, or when focus leaves it. */
function TakePart({ items, path, place }: { items: readonly Item[]; path: string; place: (el: HTMLElement | null) => void }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const current = items.some((i) => isCurrentPath(path, i.href));
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); button.current?.focus(); } };
    const onOut = (e: Event) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onOut);
    document.addEventListener("focusin", onOut);
    return () => { window.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onOut); document.removeEventListener("focusin", onOut); };
  }, [open]);
  return (
    <div ref={wrap} className="np-more">
      <button ref={button} type="button" className="np-link np-more-btn" aria-expanded={open} aria-controls="np-take-part"
        aria-current={current ? "page" : undefined} onClick={() => setOpen(!open)}
        onPointerEnter={(e) => place(e.currentTarget)} onFocus={(e) => place(e.currentTarget)}>
        Take part
        <svg className="np-more-ic" viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
      </button>
      {open && (
        <ul id="np-take-part" className="np-more-list">
          {items.map((i) => (
            <li key={i.href}>
              <Link href={i.href} className="np-more-link" aria-current={isCurrentPath(path, i.href) ? "page" : undefined} onClick={() => setOpen(false)}>{i.label}</Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
