import { Fragment } from "react";
import { Icon } from "./Icon";
import { Reveal } from "./Reveal";
import { SectionHead } from "./HomeSections";
import { BoardTraces } from "./BoardTraces";
import { focus, type FocusArea } from "@/lib/site";

/**
 * "Our focus" (home page, cream section): the six focus areas drawn as a real AI system on a dark circuit board.
 * Four chips wired in pipeline order (Data & Analytics → Machine Learning → AI & GenAI → Agents & Automation);
 * Cloud & MLOps is the deploy, monitor and retrain loop running under them from Agents back to Data;
 * Responsible AI is the guard frame around the board. Each area lists only AWS services, plus "+ more".
 * Open-ended: an empty "What's next" socket after Agents shows the board has room to grow. The data lives in
 * `focus` in lib/site.ts, so adding a service is a one-line change.
 *
 * Motion: when scrolled into view it assembles once (frame, then each chip and trace in order, then the loop),
 * after which small data packets keep flowing along the traces. Hover, keyboard focus or a tap on a chip lights
 * its traces. Reduced motion: shown complete and still. Phones: the board runs top to bottom.
 */
function Rail({ r, className }: { r: FocusArea; className: string }) {
  return (
    <div className={`fx-rail ${className}`}>
      <span className="fx-ic fx-ic-sm" aria-hidden="true"><Icon name={r.icon} className="fx-ic-svg" /></span>
      <p><b>{r.title}</b><span className="fx-dot" aria-hidden="true"> · </span><span className="fx-sub">{r.text}</span></p>
      <ul className="fx-tags" aria-label={`${r.title} services`}>{r.services.map((s) => <li key={s}>{s}</li>)}<li className="fx-more">+ more</li></ul>
    </div>
  );
}

export function FocusAreas() {
  return (
    <section className="fx" aria-labelledby="fx-title">
      <div className="wrap">
        <SectionHead id="fx-title" title="Key areas in the AI/ML ecosystem on AWS" icon="layers" />
        <p className="fx-lede">Everything we cover, shown the way it fits together in a real AI system on AWS. These are where we start, not where we stop: as AWS ships new services, they join the board.</p>

        <Reveal>
          <div className="fx-board">
            <BoardTraces />
            <Rail r={focus.guard} className="fx-guard" />

            <ol className="fx-flow">
              {focus.pipeline.map((c, i) => (
                <Fragment key={c.title}>
                  {i > 0 && (
                    <li className="fx-link" aria-hidden="true" style={{ "--i": i } as React.CSSProperties}>
                      <span className="fx-trace" /><span className="fx-pk" /><span className="fx-pk fx-pk2" />
                    </li>
                  )}
                  <li className="fx-chip" tabIndex={0} style={{ "--i": i } as React.CSSProperties}>
                    <div className="fx-chip-head">
                      <span className="fx-ic" aria-hidden="true"><Icon name={c.icon} className="fx-ic-svg" /></span>
                      <h3>{c.title}</h3>
                    </div>
                    <p>{c.text}</p>
                    <ul className="fx-svc" aria-label={`${c.title} services`}>{c.services.map((s) => <li key={s}>{s}</li>)}<li className="fx-more">+ more</li></ul>
                  </li>
                </Fragment>
              ))}
              {/* an empty socket: the board has room for what AWS ships next */}
              <li className="fx-link fx-link-next" aria-hidden="true"><span className="fx-trace" /></li>
              <li className="fx-next">
                <span className="fx-next-ic" aria-hidden="true"><Icon name="plus" className="fx-ic-svg" /></span>
                <h3>What&apos;s next</h3>
                <p>New AWS services join the board as they ship.</p>
              </li>
            </ol>

            <div className="fx-loop" aria-hidden="true">
              <span className="fx-loop-trace"><span className="fx-pk fx-pk-loop" /></span>
            </div>
            <Rail r={focus.loop} className="fx-ops" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
