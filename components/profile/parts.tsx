"use client";
/* Small shared pieces of the profile page: the section card with its own Save button and feedback, the switch,
   field error lines and the hexagon shape. */
import type { ReactNode } from "react";

/** Points of a pointy-top hexagon of radius r centred on (cx, cy). */
export function hexPoints(cx: number, cy: number, r: number): string {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 90);
    return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`;
  }).join(" ");
}

export type Status = { kind: "ok" | "error"; text: string } | null;

export function FieldError({ id, text }: { id: string; text?: string }) {
  return text ? <p id={id} className="pf-err">{text}</p> : null;
}

/** One card: h2, optional line under it, the fields, a Save button, "Unsaved changes" and saved/failed feedback. */
export function Section({
  id, title, sub, children, dirty, saving, status, onSave, saveLabel = "Save", className = "",
}: {
  id: string; title: string; sub?: ReactNode; children: ReactNode; dirty?: boolean; saving?: boolean; status?: Status;
  /** Leave out for cards without a Save button. */
  onSave?: () => void; saveLabel?: string; className?: string;
}) {
  const body = (
    <>
      {children}
      {onSave && (
        <div className="pf-save">
          <button type="submit" className="pf-btn" disabled={saving}>{saving ? "Saving…" : saveLabel}</button>
          {dirty && !saving && <p className="pf-dirty">Unsaved changes</p>}
        </div>
      )}
      <p className={status?.kind === "error" ? "pf-msg pf-msg-err" : "pf-msg pf-msg-ok"} role="status" aria-live="polite">
        {status?.text ?? ""}
      </p>
    </>
  );
  return (
    <section id={id} className={`pf-card ${dirty ? "pf-card-dirty " : ""}${className}`} aria-labelledby={`${id}-h`}>
      <h2 id={`${id}-h`} className="pf-h2" tabIndex={-1}>{title}</h2>
      {sub && <p className="pf-sub">{sub}</p>}
      {onSave ? (
        <form className="pf-form" noValidate onSubmit={(e) => { e.preventDefault(); onSave(); }}>{body}</form>
      ) : <div className="pf-form">{body}</div>}
    </section>
  );
}

export function Switch({ id, checked, onChange, label, hint, disabled }: {
  id: string; checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean;
}) {
  return (
    <div className="pf-switch-wrap">
      <label className="pf-switch" htmlFor={id}>
        <input id={id} type="checkbox" role="switch" checked={checked} disabled={disabled}
          onChange={(e) => onChange(e.target.checked)} aria-describedby={hint ? `${id}-hint` : undefined} />
        <i aria-hidden="true" />
        <span>{label}</span>
      </label>
      {hint && <p id={`${id}-hint`} className="pf-hint">{hint}</p>}
    </div>
  );
}

/** Up to two initials from a full name, e.g. "Asha Rao" → "AR". */
export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "?";
  const first = words[0][0] ?? "";
  const last = words.length > 1 ? words[words.length - 1][0] ?? "" : "";
  return (first + last).toUpperCase();
}
