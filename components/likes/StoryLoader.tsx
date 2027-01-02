"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { CHAPTERS, QUALITIES } from "@/lib/story";

/** Loads the event story only when it is close to the screen; until then a same-sized frame holds its place. */
const EventStory = dynamic(() => import("./EventStory"), { ssr: false, loading: () => <Waiting /> });


function Waiting() {
  return (
    <div className="ev ev-wait">
      <div className="ev-stage" />
      <div className="ev-controls"><ol className="ev-steps ev-steps-wait">{CHAPTERS.map((c) => <li key={c.id}>{c.name}</li>)}</ol></div>
      <p className="ev-line"><b>{CHAPTERS[0].name}.</b> {CHAPTERS[0].line}</p>
      <ul className="ev-likes" aria-label="What members liked about our events">
        {QUALITIES.map((q) => <li key={q.name}><span>{q.name}</span></li>)}
      </ul>
    </div>
  );
}

export function StoryLoader({ aws }: { aws: string | null }) {
  const box = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "900px 0px" });
    if (box.current) io.observe(box.current);
    return () => io.disconnect();
  }, []);
  return <div ref={box}>{near ? <EventStory aws={aws} /> : <Waiting />}</div>;
}
