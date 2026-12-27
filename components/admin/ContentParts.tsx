"use client";
/* Small pieces shared by the announcement and learning admin: a labelled switch, a live character count, a field
   error line, the inline delete confirmation, and the date format members see. */
import { useEffect, useId, useRef } from "react";

export function Switch({ label, hint, checked, onChange, disabled }: {
  label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void; disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="adc-switch-row">
      <span className="adc-switch-text">
        <span id={`${id}-l`}>{label}</span>
        {hint && <small id={`${id}-h`}>{hint}</small>}
      </span>
      <span className="ld-switch">
        <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)}
          aria-labelledby={`${id}-l`} aria-describedby={hint ? `${id}-h` : undefined} />
        <i aria-hidden="true" />
        <em aria-hidden="true">{checked ? "On" : "Off"}</em>
      </span>
    </div>
  );
}

/** "45 of 120" under a field; turns into a warning past the limit. Announced politely only near or past the limit. */
export function Count({ id, length, max, min = 0 }: { id: string; length: number; max: number; min?: number }) {
  const over = length > max, under = length > 0 && length < min;
  const near = length >= max * 0.9;
  return (
    <small id={id} className={`adc-count${over || under ? " adc-count-bad" : ""}`} aria-live={near || over ? "polite" : "off"}>
      {length.toLocaleString("en-GB")} of {max.toLocaleString("en-GB")} characters{over ? ` (${(length - max).toLocaleString("en-GB")} too many)` : ""}
    </small>
  );
}

export function FieldError({ id, text }: { id: string; text?: string }) {
  return text ? <p id={id} className="adc-field-error">{text}</p> : null;
}

/** Inline "Delete this …? Yes, delete / Keep it". Focus moves to "Keep it" when it opens; onCancel should return focus. */
export function DeleteConfirm({ what, pending, error, onYes, onCancel }: {
  what: string; pending: boolean; error?: string; onYes: () => void; onCancel: () => void;
}) {
  const id = useId();
  const keep = useRef<HTMLButtonElement>(null);
  useEffect(() => { keep.current?.focus(); }, []);
  return (
    <div className="adc-confirm" role="group" aria-labelledby={`${id}-q`}
      onKeyDown={(e) => { if (e.key === "Escape" && !pending) { e.stopPropagation(); onCancel(); } }}>
      <p id={`${id}-q`}><b>Delete this {what}?</b> This can&apos;t be undone.</p>
      {error && <p className="ld-error" role="alert">{error}</p>}
      <div className="adc-actions">
        <button ref={keep} type="button" className="btn btn-ghost ld-btn" onClick={onCancel} disabled={pending}>Keep it</button>
        <button type="button" className="btn btn-hero ld-btn ld-danger-solid" onClick={onYes} disabled={pending}>
          {pending ? "Deleting…" : "Yes, delete"}
        </button>
      </div>
    </div>
  );
}

/** The same date members see (fixed to India time so server and browser agree). */
export function showDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}
