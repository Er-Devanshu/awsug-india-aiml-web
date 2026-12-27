"use client";
/* The lights and the three headline words. The pictures change by themselves every few seconds (the AWS logo, then the
   three words); choosing a word shows its picture and stops the changing,
   which is also how to stop the movement between pictures. */
import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { MemberLights, type Shape } from "./MemberLights";

const WORDS: { id: Shape; text: string }[] = [{ id: "learn", text: "Learn." }, { id: "build", text: "Build." }, { id: "together", text: "Together." }];
const TURNS: Shape[] = ["aws", "learn", "build", "together"]; // "aws" is a picture only: while it shows, all three words are lit
const EVERY = 5500;

export function LoginStage({ count }: { count: number }) {
  const [at, setAt] = useState<Shape>("aws");
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (held) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setAt("learn"); return; }
    const t = setInterval(() => { if (!document.hidden) setAt((s) => TURNS[(TURNS.indexOf(s) + 1) % TURNS.length]); }, EVERY);
    return () => clearInterval(t);
  }, [held]);
  return (
    <>
      <MemberLights count={count} shape={at} />
      <div className="lf-left">
        <div className="lf-scene" aria-hidden="true" />
        <h1 className="lf-title">
          {WORDS.map((w) => (
            <button key={w.id} type="button" className="lf-word" aria-pressed={w.id === at} data-lit={w.id === at || at === "aws"} onClick={() => { setAt(w.id); setHeld(true); }}>{w.text}</button>
          ))}
        </h1>
        <p className="lf-lede">{site.tagline}</p>
      </div>
    </>
  );
}
