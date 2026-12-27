import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { isVisible } from "@/lib/pages";

export const metadata: Metadata = { title: "Page not found · AWS User Group India AI/ML" };

/* 404: one main button to Events (Home instead if Events is switched off), and a quiet way back home. No Join button:
   Join on Meetup lives on Home and Events. Same look as the simple inner pages (.page-* in app/styles/home.css). */
export default async function NotFound() {
  const events = await isVisible("events");
  return (
    <section className="page-sec">
      <div className="wrap">
        <h1 className="page-title">Page not found</h1>
        <div className="page-lede">This link is broken or the page has moved.</div>
        <div className="page-actions">
          {events ? (
            <>
              <Link href="/events" className="btn btn-hero">See our events <Icon name="arrow" className="arrow size-[18px]" /></Link>
              <Link href="/" className="btn btn-ghost">Back to home</Link>
            </>
          ) : (
            <Link href="/" className="btn btn-hero">Back to home <Icon name="arrow" className="arrow size-[18px]" /></Link>
          )}
        </div>
      </div>
    </section>
  );
}
