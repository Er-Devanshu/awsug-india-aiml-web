"use client";

import { useEffect, useState } from "react";

/**
 * Jump chips for the Contact FAQ groups. Plain anchor links that work without JavaScript; once loaded, the chip of the
 * group in view gets aria-current="true" (accent border and filled count), so the sticky side shows where you are.
 */
export function FaqJump({ groups }: { groups: { id: string; title: string; count: number }[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = groups.map((g) => document.getElementById(`faq-${g.id}`)).filter((el): el is HTMLElement => !!el);
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target.id, e.isIntersecting);
      const first = els.find((el) => seen.get(el.id));
      setActive(first ? first.id.slice(4) : null);
    }, { rootMargin: "-30% 0px -50% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [groups]);

  return (
    <nav className="cx-faq-jump" aria-label="Question topics">
      <ul>
        {groups.map((g) => (
          <li key={g.id}>
            <a href={`#faq-${g.id}`} aria-current={active === g.id ? "true" : undefined}>
              {g.title}<span className="cx-faq-n" aria-hidden="true">{g.count}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
