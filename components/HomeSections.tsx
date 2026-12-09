import Image from "next/image";
import Link from "next/link";
import eventPhoto from "@/public/images/event-speaker.jpg";
import communityPhoto from "@/public/images/community-meetup.jpg";
import { formatKpi } from "@/lib/format";
import { testimonials, site, type Testimonial } from "@/lib/site";
import { fetchMeetupEvents, upcoming, type MeetupEvent } from "@/lib/meetup";
import { CountUp } from "./CountUp";
import { DaysUntil } from "./DaysUntil";
import { Icon } from "./Icon";
import { MoreStories } from "./MoreStories";
import { Reveal } from "./Reveal";

function parts(iso: string) {
  const d = new Date(iso);
  const tz = { timeZone: "Asia/Kolkata" } as const;
  return {
    day: d.toLocaleString("en-IN", { ...tz, day: "2-digit" }),
    month: d.toLocaleString("en-IN", { ...tz, month: "short" }).toUpperCase(),
    dnum: d.toLocaleString("en-IN", { ...tz, day: "numeric" }),
    mon: d.toLocaleString("en-IN", { ...tz, month: "short" }),
    wd3: d.toLocaleString("en-IN", { ...tz, weekday: "short" }),
    time: d.toLocaleString("en-IN", { ...tz, hour: "numeric", minute: "2-digit", hour12: true }).toUpperCase(),
  };
}

function DateTile({ p, big = false }: { p: ReturnType<typeof parts>; big?: boolean }) {
  return (
    <span className={`dtile${big ? " dtile-lg" : ""}`} aria-hidden="true">
      <small>{p.month}</small>
      <b>{p.day}</b>
    </span>
  );
}

/* Small line art on the right of each smaller event card: a laptop for online, people for in person. */
function EventArt({ online }: { online: boolean }) {
  return online ? (
    <svg viewBox="0 0 64 48" className="ev-art" aria-hidden="true">
      <rect x="12" y="6" width="40" height="27" rx="3" />
      <path d="M6 39h52l-4 5H10z" />
      <path className="ev-art-fill" d="M17 11h30v17H17z" />
      <path d="M22 22l6-5 5 4 8-7" />
    </svg>
  ) : (
    <svg viewBox="0 0 64 48" className="ev-art" aria-hidden="true">
      <circle cx="32" cy="15" r="7" />
      <path d="M19 42c1.5-8 6.6-12 13-12s11.5 4 13 12" />
      <circle cx="14" cy="20" r="5" />
      <path d="M4 40c1-5.5 4.6-8.5 10-8.5" />
      <circle cx="50" cy="20" r="5" />
      <path d="M60 40c-1-5.5-4.6-8.5-10-8.5" />
    </svg>
  );
}

/* Shared section header: icon + title, optional link on the right. Same pattern in every section. No eyebrow labels. */
export function SectionHead({ id, title, icon, link, dark = false }: {
  id: string; title: string; icon: string; link?: { href: string; label: string }; dark?: boolean;
}) {
  return (
    <Reveal className="sec-head">
      <div>
        <h2 id={id} className={`sec-h${dark ? " sec-h-dark" : ""}`}><Icon name={icon} className="sec-h-ic" />{title}</h2>
      </div>
      {link && <Link href={link.href} className={`link-arrow${dark ? " link-dark" : ""}`}>{link.label} <Icon name="arrow" className="arrow size-4" /></Link>}
    </Reveal>
  );
}

/** "Online", or the venue name without its street address. */
const where = (e: MeetupEvent) => (e.online ? "Online" : e.location.split(" (")[0]);

/* Upcoming events (cream section), live from Meetup's iCal feed and refreshed every 24 hours (lib/meetup.ts):
   the next event in a dark photo panel, then up to two light cards. The full list, with past events, is on /events. */
export async function UpcomingEvents() {
  const feed = await fetchMeetupEvents();
  const events = feed && upcoming(feed);
  const [first, ...rest] = (events ?? []).slice(0, 3);
  return (
    <section aria-labelledby="ev-title" className="ev-sec">
      <div className="wrap">
        <SectionHead id="ev-title" title="Upcoming Events" icon="calendar" link={{ href: "/events", label: "View all events" }} />

        {!first ? (
          <p className="ev-empty">
            {events ? "New sessions are on the way. Follow the group on Meetup to hear first." : "We couldn't load the events just now."}{" "}
            <a href={site.meetupUrl} target="_blank" rel="noopener" className="link-arrow">See all events on Meetup <Icon name="arrow" className="arrow size-4" /></a>
          </p>
        ) : (
          <>
          <Reveal className="ev-panel">
            <div className="ev-top">
              <div className="ev-photo">
                <Image src={eventPhoto} alt="" fill sizes="(max-width: 767px) 100vw, 640px" className="object-cover object-[62%_30%]" />
              </div>
              {(() => {
                const p = parts(first.startsAt);
                return (
                  <a href={first.url} target="_blank" rel="noopener" className="ev-card ev-card-lg">
                    <DateTile p={p} big />
                    <div className="min-w-0">
                      <span className="ev-next">Next up<DaysUntil iso={first.startsAt} /></span>
                      <h3 className="ev-title-lg">{first.title}</h3>
                      <span className="ev-meta">
                        <span><Icon name="pin" className="size-4" />{where(first)}</span>
                        <i aria-hidden="true" />
                        <span><Icon name="calendar" className="size-4" />{p.wd3}, {p.mon} {p.dnum} · {p.time} IST</span>
                      </span>
                      <span className="ev-rsvp">RSVP on Meetup <Icon name="arrow" className="arrow size-4" /></span>
                    </div>
                  </a>
                );
              })()}
            </div>
          </Reveal>

            <div className="ev-row">
              {rest.map((e) => {
                const p = parts(e.startsAt);
                return (
                  <a key={e.id} href={e.url} target="_blank" rel="noopener" className="ev-card ev-card-sm">
                    <DateTile p={p} />
                    <div className="min-w-0 flex-1">
                      <h3 className="ev-title-sm">{e.title}</h3>
                      <span className="ev-meta"><span><Icon name="pin" className="size-4" />{where(e)} · {p.time} IST</span></span>
                    </div>
                    <EventArt online={e.online} />
                  </a>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

/* Community: photo panel, member initials and the live member count. */
export function Community() {
  const members = formatKpi(site.stats[0].value, "members");
  return (
    <section aria-labelledby="cm-title" className="cm-sec">
      <div className="wrap">
        <Reveal className="cm-panel">
          <div className="cm-photo"><Image src={communityPhoto} alt="" fill sizes="(max-width: 767px) 100vw, 720px" className="object-cover object-[50%_35%]" /></div>
          <div className="cm-head">
            <SectionHead id="cm-title" title="Community" icon="users" dark />
            <p>Meet, collaborate and grow with builders, learners and experts across India.</p>
          </div>

          <div className="cm-strip">
            <div className="min-w-0">
              <ul className="cm-faces" aria-label="Initials of some members on Meetup">
                {site.memberInitials.map((l, i) => <li key={i} title="Member on Meetup" className={i % 2 ? "cm-face-alt" : ""}>{l}</li>)}
                <li className="cm-face-more">{members.text}</li>
              </ul>
              <p className="cm-note">Initials from our Meetup members list. Photos come with members&apos; permission.</p>
              <a href={site.meetupMembersUrl} target="_blank" rel="noopener" className="btn btn-hero mt-5">See who&apos;s joining <Icon name="arrow" className="arrow size-[18px]" /></a>
            </div>
            <div className="cm-stat">
              <Icon name="users" className="cm-stat-ic" />
              <b><CountUp to={members.value} text={members.text} /></b>
              <span>members<br />and growing</span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* Testimonials: cream bento grid. Sample quotes until real ones are collected with consent. */
const VARIANT = ["t-featured", "t-light", "t-light", "t-light", "t-orange"] as const;

function TestimonialCard({ t, variant }: { t: Testimonial; variant: (typeof VARIANT)[number] }) {
  return (
    <figure className={`t-card ${variant}`}>
      {variant === "t-featured" && <span className="t-mark" aria-hidden="true">“</span>}
      <blockquote className="t-quote">{t.quote}</blockquote>
      <figcaption className="t-author">
        <span className="t-avatar" aria-hidden="true">{t.initials}</span>
        <span className="min-w-0">
          <b className="t-name">{t.name}</b>
          <span className="t-role">{t.role} · {t.city}</span>
        </span>
        <span className="t-tag">{t.tag}</span>
      </figcaption>
    </figure>
  );
}

export function Testimonials() {
  return (
    <section aria-labelledby="t-title" className="home-sec t-sec">
      <div className="wrap">
        <SectionHead id="t-title" title="What members say" icon="heart" />
        <MoreStories>
          {testimonials.slice(0, 5).map((t, i) => (
            <Reveal key={t.name} delay={i * 90} className={`t-cell t-cell-${i}`}>
              <TestimonialCard t={t} variant={VARIANT[i]} />
            </Reveal>
          ))}
        </MoreStories>
      </div>
    </section>
  );
}
