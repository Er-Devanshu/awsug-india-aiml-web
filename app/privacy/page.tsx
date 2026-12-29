import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/lib/site";

/* Draft: kept out of search results and out of the menu until it is final. Shown whether or not
   member sign-in is switched on, because it is only words. */
export const metadata: Metadata = {
  title: "Privacy notice · AWS User Group India AI/ML",
  description: "What we save when you sign in as a member, why, who can see it, and how to delete it.",
  robots: { index: false, follow: false },
};

const SAVED = [
  "Your email address",
  "Your full name, as your sign-in service shares it or as you type it on your first visit",
  "Your photo: the one from your sign-in service or one you upload. You can change or remove it at any time.",
  "The username you pick",
  "The dates you agreed to the Code of Conduct and to this notice",
  "Your role in the community",
  "When you joined and when you were last active",
  "Whether you said yes to news and offers by email, and when you last changed that",
  "Courses you start or finish, and any points you earn",
];
const OPTIONAL = ["Your city", "Whether you are a student, a professional or something else", "How much AWS experience you have", "Topics you are interested in", "A link to your LinkedIn profile"];

const SECTIONS = [
  { id: "what-we-save", title: "What we save" },
  { id: "why", title: "Why we save it" },
  { id: "who-sees-it", title: "Who can see it" },
  { id: "safe", title: "How we keep it safe" },
  { id: "news", title: "News and offers" },
  { id: "delete", title: "Deleting your account" },
  { id: "contact", title: "Questions" },
];

export default function PrivacyPage() {
  const email = site.contactEmail ? <a href={`mailto:${site.contactEmail}`}>email us</a> : <Link href="/contact">get in touch</Link>;
  return (
    <div className="au-pv">
      <section className="au-pv-top">
        <div className="wrap">
          <h1 className="au-pv-title">Privacy notice</h1>
          <p className="au-pv-lede">
            When you sign in as a member, we save a few details so the website can work for you. Here is what they are,
            who can see them and how to remove them.
          </p>
          <ul className="au-pv-meta"><li>Draft, December 2026</li></ul>
        </div>
      </section>

      <div className="wrap au-pv-layout">
        <nav className="au-pv-toc" aria-label="On this page">
          <ol>{SECTIONS.map((s, i) => <li key={s.id}><a href={`#${s.id}`}><span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{s.title}</a></li>)}</ol>
        </nav>

        <div className="au-pv-body">
          <Sec n={0}>
            <ul className="au-pv-list">{SAVED.map((t) => <li key={t}>{t}</li>)}</ul>
            <h3 className="au-pv-h3">Only if you choose to add them</h3>
            <ul className="au-pv-list is-optional">{OPTIONAL.map((t) => <li key={t}>{t}</li>)}</ul>
            <p>We never see your password. You sign in with another service, such as GitHub, or with a code or sign-in link we email you.</p>
            <p>
              When you sign in, our login service also keeps which of these you used and the basic details it shares (your
              name, email, photo and username there), when you signed in, and, for each device you are signed in on, its IP
              address and browser type. We use these to keep your account safe and to keep you signed in.
            </p>
          </Sec>

          <Sec n={1}>
            <ul className="au-pv-list">
              <li>To run your member account</li>
              <li>To show your progress</li>
              <li>To keep the community safe</li>
              <li>To email you news and offers, only if you said yes</li>
            </ul>
          </Sec>

          <Sec n={2}>
            <div className="au-pv-cards">
              <div className="au-pv-card"><b>Other members</b><p>Only your username and points on rankings, and your username and streak on the public streak board, and only if you choose to appear.</p></div>
              <div className="au-pv-card"><b>Our community team</b><p>Only our small community team can use your details, and only to run the community.</p></div>
            </div>
          </Sec>

          <Sec n={3}>
            <p>Your details are encrypted while they travel to us and where they are stored.</p>
          </Sec>

          <Sec n={4}>
            <p>We only send these if you say yes, and you can stop them whenever you like from your profile. We don&rsquo;t sell your details or pass them to other companies for their own marketing.</p>
          </Sec>

          <Sec n={5}>
            <p>You can change your details at any time in <b>My profile</b>. To leave, go to <b>My profile</b>, then <b>Leave the community</b>: this deletes your login, your profile, your team role if you have one, your points and your course progress. It deletes your account on this website only and doesn&rsquo;t remove you from our Meetup group.</p>
          </Sec>

          <Sec n={6}>
            <p className="au-pv-next">Something unclear, or want to ask about your details? Please {email}.</p>
          </Sec>
        </div>
      </div>
    </div>
  );
}

function Sec({ n, children }: { n: number; children: React.ReactNode }) {
  const s = SECTIONS[n];
  return (
    <section id={s.id} className="au-pv-sec" aria-labelledby={`${s.id}-h`}>
      <h2 id={`${s.id}-h`} className="au-pv-h2"><span aria-hidden="true">{String(n + 1).padStart(2, "0")}</span>{s.title}</h2>
      {children}
    </section>
  );
}
