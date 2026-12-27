"use client";
/* The switches for SectionSwitches. Each switch calls setSectionSwitch (rpc set_page_visibility), shows the new
   state while it saves, and is disabled for a section that isn't built yet. */
import { useId, useOptimistic, useState, useTransition } from "react";
import { setSectionSwitch, type ContentResult } from "@/app/admin/content-actions";
import { sectionStatus, type Section } from "@/lib/content";

function SectionRow({ s }: { s: Section }) {
  const id = useId();
  const [on, setOn] = useOptimistic(s.is_switched_on);
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const locked = !s.is_ready;
  const status = sectionStatus(pending ? { ...s, is_switched_on: on } : s);

  const toggle = (next: boolean) => {
    setError(undefined);
    start(async () => {
      setOn(next);
      let r: ContentResult;
      try { r = await setSectionSwitch(s.slug, next); } catch { r = { error: "We couldn't reach the server. Please check your connection and try again." }; }
      if (r.error) setError(r.error);
    });
  };

  return (
    <li>
      <div className="ld-page-row">
        <span className="ld-page-name">
          <span id={`${id}-l`}>{s.label}</span>
          <small id={`${id}-n`}>{status}</small>
        </span>
        <span className="ld-switch">
          <input type="checkbox" role="switch" checked={on} disabled={locked || pending}
            aria-labelledby={`${id}-l`} aria-describedby={`${id}-n`} onChange={(e) => toggle(e.target.checked)} />
          <i aria-hidden="true" />
          <em aria-hidden="true">{pending ? "Saving…" : on ? "On" : "Off"}</em>
        </span>
      </div>
      {error && <p className="ld-error" role="alert">{s.label}: {error}</p>}
    </li>
  );
}

export function SectionSwitchList({ sections }: { sections: Section[] }) {
  return <ul className="ld-pages">{sections.map((s) => <SectionRow key={s.slug} s={s} />)}</ul>;
}
