import Link from "next/link";
import { site } from "@/lib/site";
import { Icon } from "./Icon";
import { NewTab } from "@/components/NewTab";

/** Heading block for inner pages: title, intro text, optional "coming soon" chip and actions. */
export function PageIntro({ title, children, soon = false }: {
  title: string; children: React.ReactNode; soon?: boolean;
}) {
  return (
    <section className="page-sec">
      <div className="wrap">
        <h1 className="page-title">{title}</h1>
        <div className="page-lede">{children}</div>
        {soon && <span className="page-soon">Full page coming soon</span>}
        <div className="page-actions">
          <a href={site.meetupUrl} target="_blank" rel="noopener" className="btn btn-hero">Join on Meetup <Icon name="arrow" className="arrow size-[18px]" /><NewTab /></a>
          <Link href="/" className="btn btn-ghost">Back to home</Link>
        </div>
      </div>
    </section>
  );
}
