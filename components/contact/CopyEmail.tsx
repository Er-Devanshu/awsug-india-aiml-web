"use client";
import { useState } from "react";

/** Copies the contact email to the clipboard and says so for a moment. */
export function CopyEmail({ email }: { email: string }) {
  const [done, setDone] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {
      /* clipboard blocked: the Email button above still opens a message */
    }
  }
  return (
    <button type="button" className="cx-copy" onClick={copy}>
      <span aria-live="polite">{done ? "Copied" : "Copy email address"}</span>
    </button>
  );
}
