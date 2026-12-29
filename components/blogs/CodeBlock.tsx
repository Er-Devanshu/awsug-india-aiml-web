"use client";
import { useEffect, useRef, useState } from "react";

/* A code sample: no highlighter, just a calm monospace block that scrolls sideways on its own (never the page).
   The scroll area takes keyboard focus so it can be scrolled with arrow keys. Copy reports itself to screen readers. */
export function CodeBlock({ language, text }: { language: string; text: string }) {
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try { await navigator.clipboard.writeText(text); setCopied("ok"); }
    catch { setCopied("fail"); }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(""), 2500);
  }

  return (
    <figure className="bl-code">
      <figcaption className="bl-code-bar">
        <span className="bl-code-lang">{language}</span>
        <button type="button" className="bl-code-copy" onClick={copy}>
          {copied === "ok" ? "Copied" : "Copy"}<span className="sr-only"> {language} code</span>
        </button>
        <span className="sr-only" aria-live="polite">{copied === "ok" ? "Code copied" : copied === "fail" ? "Could not copy. Select the code and copy it yourself." : ""}</span>
      </figcaption>
      <pre className="bl-code-pre" tabIndex={0} aria-label={`${language} code sample`}><code>{text}</code></pre>
    </figure>
  );
}
