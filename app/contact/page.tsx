import Image from "next/image";
import Link from "next/link";
import { AnimatedLogo } from "@/components/AnimatedLogo";
import { CopyEmail } from "@/components/contact/CopyEmail";
import { FAQ } from "@/components/contact/topics";
import { SocialButtons } from "@/components/SocialButtons";
import { site } from "@/lib/site";
import skyline from "@/public/images/contact-skyline.webp";
import skylineNight from "@/public/images/contact-skyline-night.webp";
import { faqSchema, jsonLd, pageMeta } from "@/lib/seo";

/** The chat card over the image: what people most often write to us about, then our nudge to the buttons. */
const ASKS = ["Want to give a talk?", "Got a venue for a meetup?", "An idea for the site?"];

export const metadata = pageMeta("/contact", "Contact · AWS User Group India AI/ML",
  "Reach AWS User Group India AI/ML on Meetup, Instagram or LinkedIn about speaking, hosting a session, partnering or anything on this site.");

/**
 * Contact. Title, one paragraph and the four contact buttons next to Devanshu's sunset skyline image, which fills the
 * right of the cover from the text to the screen edge and fades softly into the page on every side, with a light sweep over
 * the water and a "community inbox" chat card whose messages arrive one by one. Everything holds still under reduced motion. Then the FAQ.
 */
export default function ContactPage() {
  return (
    <div className="cx">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(faqSchema(FAQ))} />
      <section className="cx-hero">
        <div className="wrap cx-hero-grid">
          <div className="cx-intro">
            <h1 className="cx-title">Let&rsquo;s talk.</h1>
            <p className="cx-lede">
              The Community Leaders of AWS User Group India AI/ML read every message. Write to us about a talk, a venue,
              a partnership or anything on this site.
            </p>
            <SocialButtons email className="cx-soc" />
            {site.contactEmail && (
              <p className="cx-mail"><a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a><CopyEmail email={site.contactEmail} /></p>
            )}
          </div>
        </div>
        <div className="cx-art">
          <div className="cx-art-frame">
            {/* contact-skyline.webp: Devanshu's 1670px image upscaled 2x (Lanczos + light sharpening) so it stays sharp when it fills half the screen. Quality 90 (next.config.ts); phones get a smaller copy. */}
            {/* loading="lazy": the copy for the other theme is hidden, so browsers don't download it until the lamp is switched. */}
            <Image className="cx-sky-day" src={skyline} alt="" quality={90} loading="lazy" fetchPriority="high" fill sizes="(max-width: 1023px) 100vw, 72vw" />
            <Image className="cx-sky-night" src={skylineNight} alt="" quality={90} loading="lazy" fetchPriority="high" fill sizes="(max-width: 1023px) 100vw, 72vw" />
            <span className="cx-art-sheen" aria-hidden="true" />
          </div>
          <div className="cx-chat" aria-label="Things people write to us about">
            <div className="cx-chat-head">
              <AnimatedLogo mark className="logo-bold logo-on-dark cx-chat-logo" />
              <span><b>AWS User Group India AI/ML</b><span>Community inbox</span></span>
            </div>
            <ul className="cx-chat-msgs">
              {ASKS.map((q, i) => <li key={q} className="cx-msg" style={{ "--d": i } as React.CSSProperties}>{q}</li>)}
              <li className="cx-msg cx-msg-us" style={{ "--d": ASKS.length } as React.CSSProperties}>Pick a button and write to us.</li>
            </ul>
            <span className="cx-typing" aria-hidden="true"><i /><i /><i /></span>
          </div>
        </div>
      </section>

      <section className="cx-faq-sec" aria-labelledby="cx-faq">
        <div className="wrap">
          <div className="cx-faq-panel">
            <h2 id="cx-faq" className="cx-h2">Questions people ask</h2>
            <div className="cx-faq">
              {FAQ.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary>{f.q}<span className="cx-faq-ic" aria-hidden="true" /></summary>
                  <p>
                    {f.q.startsWith("What if") ? (<>Every session follows our <Link href="/code-of-conduct">Code of Conduct</Link>, which also lists who to contact about a safety concern.</>)
                      : f.q === "How do I join?" ? (<>Join the group on <a href={site.meetupUrl} target="_blank" rel="noopener">Meetup</a>. It&rsquo;s one click, and Meetup emails you whenever we announce a new session.</>)
                      : f.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
