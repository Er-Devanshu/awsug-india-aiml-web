"use client";
import { useState } from "react";

/** Testimonials grid. On phones only the first cards show until "More stories" is pressed; all cards stay in the HTML. */
export function MoreStories({ children }: { children: React.ReactNode }) {
  const [all, setAll] = useState(false);
  return (
    <>
      <div id="t-grid" className={`t-grid${all ? " t-all" : ""}`}>{children}</div>
      <button type="button" className="t-more" aria-expanded={all} aria-controls="t-grid" onClick={() => setAll(!all)}>
        {all ? "Fewer stories ↑" : "More stories ↓"}
      </button>
    </>
  );
}
