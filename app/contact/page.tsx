import Image from "next/image";
import { notFound } from "next/navigation";
import { isVisible } from "@/lib/pages";
import Link from "next/link";
import { AnimatedLogo } from "@/components/AnimatedLogo";
import { FAQ, FAQ_GROUPS, FAQ_PLAIN, type FaqSegment } from "@/components/contact/topics";
import { FaqJump } from "@/components/contact/FaqJump";
import { SocialButtons } from "@/components/SocialButtons";
import { site } from "@/lib/site";
import skyline from "@/public/images/contact-skyline.webp";
import skylineNight from "@/public/images/contact-skyline-night.webp";
import { faqSchema, jsonLd, pageMeta } from "@/lib/seo";
import { NewTab } from "@/components/NewTab";

/** The chat card over the image: what people most often write to us about, then our nudge to the buttons. */
const ASKS = ["Want to give a talk?", "Got a venue for a meetup?", "An idea for the site?"];

export const metadata = pageMeta("/contact", "Contact and FAQ: join or speak · AWS User Group India AI/ML",
  "How to join AWS User Group India AI/ML, give a talk, host a session or partner with us, plus answers on cost, virtual and in-person events and experience needed.");

/**
 * Contact. Title, one paragraph and the four contact buttons next to Devanshu's sunset skyline image, which fills the
 * right of the cover from the text to the screen edge and fades softly into the page on every side, with a light sweep over
 * the water and a "community inbox" chat card whose messages arrive one by one. Everything holds still under reduced motion. Then the FAQ:
 * a sticky side (title, one line, jump chips per group, a Meetup link) and the questions as cards, grouped as in topics.ts.
 */
export default async function ContactPage() {
  if (!(await isVisible("contact"))) notFound(); // switched off by a Community Leader
  return (
    <div className="cx">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqSchema(FAQ_PLAIN))} />
      <section className="cx-hero">
        <div className="wrap cx-hero-grid">
          <div className="cx-intro">
            <h1 className="cx-title">Let&rsquo;s talk.</h1>
            <p className="cx-lede">
              We&rsquo;d love to hear from you. The Community Leaders of AWS User Group India AI/ML read every message, so
              write to us about a talk, a venue, a partnership or anything else.
            </p>
            <SocialButtons email className="cx-soc" />
          </div>
        </div>
        <div className="cx-art">
          <div className="cx-art-frame">
            {/* contact-skyline.webp: Devanshu's 1670px image upscaled 2x (Lanczos + light sharpening) so it stays sharp when it fills half the screen. Default quality 75: half the size of 90 with no visible banding in the sky (checked 15 Dec 2026); phones get a smaller copy. */}
            {/* loading="lazy": the copy for the other theme is hidden, so browsers don't download it until the lamp is switched. */}
            <Image className="cx-sky-day" src={skyline} alt="" loading="eager" fill sizes="(max-width: 1023px) 100vw, 72vw" />
            <Image className="cx-sky-night" src={skylineNight} alt="" loading="eager" fill sizes="(max-width: 1023px) 100vw, 72vw" />
            <span className="cx-art-sheen" aria-hidden="true" />
          </div>
          <div className="cx-chat" role="group" aria-label="Examples of what people write to us about">
            <div className="cx-chat-head">
              <AnimatedLogo className="logo-bold logo-on-dark cx-chat-logo" />
              <span><b>AWS User Group India AI/ML</b><span>Community inbox</span></span>
            </div>
            <ul className="cx-chat-msgs">
              {ASKS.map((q, i) => <li key={q} className="cx-msg" style={{ "--d": i } as React.CSSProperties}>{q}</li>)}
              <li className="cx-msg cx-msg-us" style={{ "--d": ASKS.length } as React.CSSProperties}>Email us, or message us on Meetup, Instagram or LinkedIn.</li>
            </ul>
            <span className="cx-typing" aria-hidden="true"><i /><i /><i /></span>
          </div>
        </div>
      </section>

      <section className="cx-faq-sec" aria-labelledby="cx-faq">
        <div className="wrap cx-faq-grid">
          <div className="cx-faq-side">
            <h2 id="cx-faq" className="cx-h2">Questions people ask</h2>
            <p className="cx-faq-lede">New here? These are the things people ask us most, from cost and sessions to speaking and getting help.</p>
            <FaqJump groups={FAQ_GROUPS.map((g) => ({ id: g.id, title: g.title, count: FAQ.filter((f) => f.group === g.id).length }))} />
            <FaqMore className="cx-faq-more cx-faq-more-side" />
          </div>
          <div className="cx-faq-groups">
            {FAQ_GROUPS.map((g, gi) => (
              <section key={g.id} id={`faq-${g.id}`} className="cx-faq-group" aria-labelledby={`faq-${g.id}-h`}>
                <h3 id={`faq-${g.id}-h`} className="cx-faq-gh">{g.title}</h3>
                <div className="cx-faq">
                  {FAQ.filter((f) => f.group === g.id).map((f, i) => (
                    <details key={f.q} open={gi === 0 && i === 0}>
                      <summary>{f.q}<span className="cx-faq-ic" aria-hidden="true" /></summary>
                      <p>{f.a.map(renderSegment)}</p>
                    </details>
                  ))}
                </div>
              </section>
            ))}
            <FaqMore className="cx-faq-more cx-faq-more-end" />
          </div>
        </div>
      </section>
    </div>
  );
}

/** "Didn't find it?" link. Shown under the side on wide screens and after the questions on narrow ones (CSS picks one). */
function FaqMore({ className }: { className: string }) {
  return (
    <p className={className}>
      Didn&rsquo;t find it? <a href={site.meetupUrl} target="_blank" rel="noopener">Message the organisers on Meetup<NewTab /></a>
    </p>
  );
}

/** One piece of an FAQ answer: plain text, a site link, or a link that opens in a new tab. */
function renderSegment(s: FaqSegment, k: number) {
  if (typeof s === "string") return s;
  if (s.external) return <a key={k} href={s.href} target="_blank" rel="noopener">{s.text}<NewTab /></a>;
  if (s.href.startsWith("/")) return <Link key={k} href={s.href}>{s.text}</Link>;
  return <a key={k} href={s.href}>{s.text}</a>;
}
